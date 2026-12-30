#!/usr/bin/env python3
"""Zero-dependency MCP stdio server for the Antigravity Gemini 4 Presets UI."""

from __future__ import annotations

import argparse
import concurrent.futures
import contextlib
import csv
import datetime as dt
import errno
import hashlib
import io
import json
import os
import re
import shlex
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from collections.abc import Iterator
from pathlib import Path
from typing import Any

try:
    import fcntl as _fcntl
except ImportError:
    _fcntl = None  # type: ignore[assignment]

try:
    import msvcrt as _msvcrt
except ImportError:
    _msvcrt = None  # type: ignore[assignment]

_RETRY_DELAYS = (0.05, 0.1, 0.2, 0.4, 0.8)
_LOCK_TIMEOUT_SEC = 30.0
_LOCK_POLL_SEC = 0.05
_LINK_REPARSE_TAGS = frozenset(
    {
        getattr(stat, "IO_REPARSE_TAG_SYMLINK", 0xA000000C),
        getattr(stat, "IO_REPARSE_TAG_MOUNT_POINT", 0xA0000003),
    }
)

APP_URI = "ui://antigravity-agent-presets/app.html"
APP_MIME = "text/html;profile=mcp-app"
DEFAULT_PLUGIN_VERSION = "0.11.0.2"
DEFAULT_UPSTREAM_VERSION = "0.11.0"
VALID_PROFILES = ("balance", "quality", "extra-quality")
PROFILE_DETECT_ORDER = ("extra-quality", "quality", "balance")
PROFILE_LABELS = {
    "balance": "Balance",
    "quality": "Quality",
    "extra-quality": "Extra Quality",
}
TIER_KEY_MAP = {
    "balance": "balance",
    "quality": "quality",
    "extra-quality": "extraQuality",
}
PLUGIN_REPO = "CyberChun0329/antigravity-agent-presets"
DEFAULT_UPSTREAM_REPO = "CyberChun0329/codex-agent-presets"
ALLOWED_ARCHIVE_HOSTS = frozenset(
    {"github.com", "codeload.github.com", "objects.githubusercontent.com"}
)
UPDATE_CACHE_TTL_SEC = 3600
ERROR_CACHE_TTL_SEC = 60
MAX_TARBALL_BYTES = 25 * 1024 * 1024
MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024
MAX_TAR_MEMBERS = 500
MANAGED_FILES = (
    "mcp_config.json",
    "UPSTREAM.json",
    "CHANGELOG.md",
    "AGENTS.md",
    "LICENSE",
    "README.md",
    "README.zh-CN.md",
    "EVIDENCE.md",
    "EVIDENCE.zh-CN.md",
    ".gitignore",
)
MANAGED_DIRS = ("agents", "assets", "benchmarks", "bin", "profiles", "skills", "ui")

FALLBACK_AUTO_SWARM_BLOCK = """<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Auto-start `/swarm` for heavy multi-stream collaboration**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini worker pinning above) for tasks that justify swarm startup overhead — **3+ independent parallel workstreams/modules**, **5+ independent targets/files** batched via `tasks`, **large cross-module refactors or repo-wide multi-angle audits** needing early parallel `verifier`s (`author <-> verifier` peer handoffs), `fork`, `channels`, or `/goal` long-running runs — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Prefer exact `invoke_subagent` or direct chat for lighter work**: Handle pure Q&A, 1–2 step lookups, and small 1–2 file edits directly; use standard `invoke_subagent` (with exact `v0.10.0` Gemini model pinning and tool-level read-only `scout`/`reviewer` roles, zero swarm startup tax) for single-module work, routine 3–5 file edits, 1–2 parallel slices, or a simple author + blind reviewer handoff. Also skip swarm when missing requirements need user clarification first.
<!-- antigravity-auto-swarm:end -->"""

_AUTO_SWARM_RE = re.compile(
    r"\n*<!-- antigravity-auto-swarm:start -->.*?<!-- antigravity-auto-swarm:end -->\n*",
    flags=re.S,
)

ROLE_ORDER = [
    "scout",
    "bounded-analyst",
    "bounded-worker",
    "operator",
    "analyst",
    "implementer",
    "reviewer",
    "critical",
]
BENCHMARK_PANELS = [
    ("frontiercode-2-0", "FrontierCode 2.0"),
    ("terminalbench-4-1", "Terminal-Bench 4.1"),
    ("artificial-analysis-intelligence-index", "AA Intelligence Index v5.1"),
    ("automationbench-aa", "AutomationBench v1.5"),
    ("terminal-bench-science", "Terminal-Bench Science"),
    ("gdp-pdf", "GDP.pdf Doc QA"),
    ("mlcr-aa", "AA-MLCR"),
    ("hle-diamond", "HLE Diamond"),
    ("omniscience", "AA-Omniscience"),
    ("aa-briefcase", "AA-Briefcase"),
    ("critpt-v2", "CritPt v2"),
    ("frontierphysics", "FrontierPhysics"),
    ("mka", "MKA"),
    ("harvey-lab-aa", "Harvey LAB-AA"),
    ("aa-3d", "AA-3D"),
    ("aa-inboxbench", "AA-InboxBench"),
]
KEY_PAIRS = [
    "Helium/low",
    "Helium/medium",
    "Helium/high",
    "Helium/xhigh",
    "Hydrogen/low",
    "Hydrogen/medium",
    "Hydrogen/high",
    "Hydrogen/xhigh",
    "Neon/low",
    "Neon/medium",
    "Neon/high",
    "Neon/xhigh",
    "Carbon/low",
    "Carbon/medium",
    "Carbon/high",
]

# Cache entry: (monotonic_timestamp, ttl_seconds, report_dict)
_UPDATE_CACHE: dict[str, tuple[float, float, dict[str, Any]]] = {}
_UPDATE_CACHE_LOCK = threading.Lock()
_MUTATION_THREAD_LOCK = threading.Lock()


def read_json(path: Path, default: dict[str, Any]) -> dict[str, Any]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else dict(default)
    except Exception:
        return dict(default)


def _normalize_text(data: bytes) -> str:
    return data.decode("utf-8", errors="replace").replace("\r\n", "\n").rstrip("\n")


def _strip_version_comment(data: bytes) -> str:
    return re.sub(r"version:\s*[0-9.]+", "version: X", _normalize_text(data))


def _file_sha256(path: Path) -> str:
    if not path.is_file():
        return ""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _lock_path_for_root(root: Path) -> Path:
    digest = hashlib.sha256(str(root.resolve()).encode("utf-8")).hexdigest()[:16]
    return Path(tempfile.gettempdir()) / f"antigravity-agent-presets-{digest}.lock"


def _is_link_or_junction(path: Path) -> bool:
    """Return True for symlinks and Windows NTFS junctions (including broken ones)."""
    try:
        if path.is_symlink():
            return True
        isjunction = getattr(os.path, "isjunction", None)
        if isjunction is not None and isjunction(path):
            return True
        if os.name == "nt":
            st = os.lstat(path)
            return getattr(st, "st_reparse_tag", 0) in _LINK_REPARSE_TAGS
        return False
    except OSError:
        return False


def _path_identity(path: Path) -> tuple[int, int] | None:
    """Return (st_dev, st_ino) via lstat, or None if unavailable or st_ino is 0."""
    try:
        st = os.lstat(path)
    except OSError:
        return None
    return (st.st_dev, st.st_ino) if st.st_ino != 0 else None


def _clear_readonly(path: Path) -> None:
    """Best-effort clear read-only bit without following symlinks/junctions or dropping dir exec bit."""
    if _is_link_or_junction(path):
        return
    try:
        st = os.lstat(path)
        if stat.S_ISLNK(st.st_mode):
            return
        if os.name == "nt" and getattr(st, "st_reparse_tag", 0) in _LINK_REPARSE_TAGS:
            return
        mode = stat.S_IMODE(st.st_mode) | stat.S_IWRITE | stat.S_IREAD
        if stat.S_ISDIR(st.st_mode):
            mode |= stat.S_IEXEC
        os.chmod(path, mode)
    except OSError:
        pass


def _is_retryable_fs_error(exc: OSError) -> bool:
    return isinstance(exc, PermissionError) or getattr(exc, "winerror", None) in (5, 32, 33, 145)


def _unlink_safe(path: Path) -> None:
    for attempt in range(len(_RETRY_DELAYS) + 1):
        try:
            path.unlink(missing_ok=True)
            return
        except OSError as exc:
            if not _is_retryable_fs_error(exc) or attempt >= len(_RETRY_DELAYS):
                raise
            _clear_readonly(path)
            time.sleep(_RETRY_DELAYS[attempt])


def _rmtree_safe(path: Path, ignore_errors: bool = False) -> None:
    if _is_link_or_junction(path):
        if path.is_symlink():
            try:
                _unlink_safe(path)
            except OSError:
                if not ignore_errors:
                    raise
            return
        for attempt in range(len(_RETRY_DELAYS) + 1):
            try:
                os.rmdir(path)
                return
            except FileNotFoundError:
                return
            except OSError as exc:
                if _is_retryable_fs_error(exc) and attempt < len(_RETRY_DELAYS):
                    time.sleep(_RETRY_DELAYS[attempt])
                    continue
                if ignore_errors:
                    return
                raise
    if not path.exists():
        return
    if not path.is_dir():
        if ignore_errors:
            return
        raise NotADirectoryError(errno.ENOTDIR, os.strerror(errno.ENOTDIR), str(path))

    def _remove_with_retry(func: Any, target: Path, allow_retry: bool) -> None:
        try:
            func(target)
        except FileNotFoundError:
            return
        except OSError as exc:
            if _is_retryable_fs_error(exc):
                _clear_readonly(target)
                try:
                    func(target)
                    return
                except FileNotFoundError:
                    return
                except OSError as retry_exc:
                    if _is_retryable_fs_error(retry_exc) and allow_retry:
                        raise
                    if ignore_errors:
                        return
                    raise
            if ignore_errors:
                return
            raise

    for attempt in range(len(_RETRY_DELAYS) + 1):
        if not path.exists() and not _is_link_or_junction(path):
            return
        allow_retry = attempt < len(_RETRY_DELAYS)
        try:
            if os.name == "nt" or sys.version_info < (3, 12):
                dirs_to_remove: list[Path] = []
                junctions_to_remove: list[Path] = []

                def _on_walk_error(exc: OSError) -> None:
                    if _is_retryable_fs_error(exc) and allow_retry:
                        raise exc
                    if not ignore_errors:
                        raise exc

                for dirpath, dirnames, filenames in os.walk(
                    path, topdown=True, followlinks=False, onerror=_on_walk_error
                ):
                    cur_dir = Path(dirpath)
                    dirs_to_remove.append(cur_dir)
                    kept_dirs: list[str] = []
                    for dname in dirnames:
                        sub = cur_dir / dname
                        if _is_link_or_junction(sub):
                            if sub.is_symlink():
                                _remove_with_retry(os.unlink, sub, allow_retry)
                            else:
                                junctions_to_remove.append(sub)
                        else:
                            kept_dirs.append(dname)
                    dirnames[:] = kept_dirs
                    for fname in filenames:
                        sub = cur_dir / fname
                        if _is_link_or_junction(sub) and not sub.is_symlink():
                            junctions_to_remove.append(sub)
                        else:
                            _remove_with_retry(os.unlink, sub, allow_retry)
                for jdir in junctions_to_remove:
                    try:
                        os.rmdir(jdir)
                    except FileNotFoundError:
                        pass
                    except OSError as exc:
                        if _is_retryable_fs_error(exc) and allow_retry:
                            raise
                        if not ignore_errors:
                            raise
                for d in reversed(dirs_to_remove):
                    _remove_with_retry(os.rmdir, d, allow_retry)
                return

            def _handle_exc(func: Any, target: str, exc: BaseException) -> None:
                if isinstance(exc, FileNotFoundError):
                    return
                if isinstance(exc, OSError) and _is_retryable_fs_error(exc):
                    _clear_readonly(Path(target))
                    if func in (os.unlink, os.rmdir, os.remove):
                        try:
                            func(target)
                            return
                        except FileNotFoundError:
                            return
                        except OSError as retry_exc:
                            if _is_retryable_fs_error(retry_exc) and allow_retry:
                                raise
                            if ignore_errors:
                                return
                            raise
                    if allow_retry:
                        raise exc
                if ignore_errors:
                    return
                raise exc

            shutil.rmtree(path, onexc=_handle_exc)
            return
        except FileNotFoundError:
            return
        except OSError as exc:
            if _is_retryable_fs_error(exc) and allow_retry:
                time.sleep(_RETRY_DELAYS[attempt])
                continue
            if ignore_errors:
                return
            raise


def _has_pycache_part(rel_path: Path) -> bool:
    return any(p.lower() == "__pycache__" for p in rel_path.parts)


def _is_ignored_runtime_path(rel_path: Path) -> bool:
    if _has_pycache_part(rel_path):
        return True
    name_lower = rel_path.name.lower()
    return name_lower in (".ds_store", "thumbs.db") or name_lower.endswith((".pyc", ".pyo"))


@contextlib.contextmanager
def _mutation_lock(root: Path) -> Iterator[None]:
    """Serialize rules/update mutations across threads and processes."""
    lock_path = _lock_path_for_root(root)
    with _MUTATION_THREAD_LOCK:
        if _fcntl is None and _msvcrt is None:
            yield
            return
        lock_path.parent.mkdir(parents=True, exist_ok=True)
        flags = os.O_CREAT | os.O_RDWR | getattr(os, "O_BINARY", 0)
        fd = os.open(str(lock_path), flags, 0o600)
        try:
            if _fcntl is not None:
                _fcntl.flock(fd, _fcntl.LOCK_EX)
                try:
                    yield
                finally:
                    try:
                        _fcntl.flock(fd, _fcntl.LOCK_UN)
                    except OSError:
                        pass
            else:
                assert _msvcrt is not None
                deadline = time.monotonic() + _LOCK_TIMEOUT_SEC
                locked = False
                while not locked:
                    if os.fstat(fd).st_size == 0:
                        os.lseek(fd, 0, os.SEEK_SET)
                        try:
                            os.write(fd, b"\0")
                        except OSError as exc:
                            if exc.errno not in (errno.EACCES, errno.EAGAIN, errno.EDEADLK) and not _is_retryable_fs_error(exc):
                                raise
                    os.lseek(fd, 0, os.SEEK_SET)
                    try:
                        _msvcrt.locking(fd, _msvcrt.LK_NBLCK, 1)
                        locked = True
                    except OSError as exc:
                        if exc.errno not in (errno.EACCES, errno.EAGAIN, errno.EDEADLK) and not _is_retryable_fs_error(exc):
                            raise
                        if time.monotonic() >= deadline:
                            raise TimeoutError(f"Timed out acquiring mutation lock: {lock_path}") from exc
                        time.sleep(_LOCK_POLL_SEC)
                try:
                    yield
                finally:
                    try:
                        os.lseek(fd, 0, os.SEEK_SET)
                        _msvcrt.locking(fd, _msvcrt.LK_UNLCK, 1)
                    except OSError:
                        pass
        finally:
            os.close(fd)


def _atomic_write_bytes(dst: Path, data: bytes) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    mode = 0o644
    if os.name != "nt":
        try:
            st = dst.stat()
            if stat.S_ISREG(st.st_mode):
                existing_mode = stat.S_IMODE(st.st_mode)
                mode = 0o644 if existing_mode == 0o600 else (existing_mode | stat.S_IWUSR)
        except OSError:
            mode = 0o644
    fd, tmp_name = tempfile.mkstemp(prefix=f".{dst.name}.", suffix=".tmp", dir=str(dst.parent))
    try:
        with os.fdopen(fd, "wb") as tmp_file:
            tmp_file.write(data)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        if os.name != "nt":
            os.chmod(tmp_name, mode)
        for attempt in range(len(_RETRY_DELAYS) + 1):
            try:
                os.replace(tmp_name, dst)
                break
            except OSError as exc:
                if not _is_retryable_fs_error(exc) or attempt >= len(_RETRY_DELAYS):
                    raise
                _clear_readonly(dst)
                time.sleep(_RETRY_DELAYS[attempt])
    except Exception:
        _clear_readonly(Path(tmp_name))
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def _run_git(args: list[str], timeout: float = 10.0) -> subprocess.CompletedProcess[str]:
    """Run git without inheriting MCP stdio stdin or allowing interactive prompts."""
    env = dict(os.environ)
    env["GIT_TERMINAL_PROMPT"] = "0"
    return subprocess.run(
        ["git", *args],
        stdin=subprocess.DEVNULL,
        capture_output=True,
        text=True,
        timeout=timeout,
        env=env,
        check=False,
    )


def parse_version_tuple(raw: str | None) -> tuple[int, ...] | None:
    """Parse strict stable numeric release versions (rejects pre-release tags)."""
    if not raw:
        return None
    cleaned = raw.strip().lstrip("vV")
    if not re.fullmatch(r"\d+(?:\.\d+)*", cleaned):
        return None
    parts = [int(x) for x in cleaned.split(".")]
    while len(parts) < 4:
        parts.append(0)
    return tuple(parts)


def is_newer_version(latest: str | None, local: str | None) -> bool:
    lt = parse_version_tuple(latest)
    lc = parse_version_tuple(local)
    if lt is None or lc is None:
        return False
    max_len = max(len(lt), len(lc))
    lt_pad = lt + (0,) * (max_len - len(lt))
    lc_pad = lc + (0,) * (max_len - len(lc))
    return lt_pad > lc_pad


def extract_github_repo(url_or_slug: str | None, fallback: str) -> str:
    if not url_or_slug:
        return fallback
    candidate = url_or_slug.strip()
    m = re.search(
        r"github\.com[:/]([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+?)(?:\.git|/)?$",
        candidate,
    )
    slug = m.group(1) if m else candidate
    if re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", slug):
        owner, repo = slug.split("/", 1)
        if owner not in (".", "..") and repo not in (".", "..") and ".." not in slug:
            return slug
    return fallback


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self, req: Any, fp: Any, code: int, msg: str, headers: Any, newurl: str
    ) -> None:
        return None


class _SafeGitHubRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self, req: Any, fp: Any, code: int, msg: str, headers: Any, newurl: str
    ) -> Any:
        parsed = urllib.parse.urlparse(newurl)
        if parsed.scheme != "https" or (parsed.hostname or "").lower() not in ALLOWED_ARCHIVE_HOSTS:
            raise RuntimeError(f"Refusing unsafe archive redirect target: {parsed.scheme}://{parsed.hostname}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _check_release_redirect(
    repo: str, user_agent: str, timeout: float = 5.0
) -> tuple[str | None, str | None]:
    """Query GitHub's /releases/latest 302 redirect (no REST API rate limit)."""
    opener = urllib.request.build_opener(_NoRedirect)
    req = urllib.request.Request(
        f"https://github.com/{repo}/releases/latest",
        method="HEAD",
        headers={"User-Agent": user_agent},
    )
    location = ""
    try:
        with opener.open(req, timeout=timeout) as resp:
            location = resp.geturl() or ""
    except urllib.error.HTTPError as exc:
        if exc.code in (301, 302, 303, 307, 308):
            location = str(exc.headers.get("Location") or "")
        else:
            raise
    m = re.search(r"/releases/tag/([^/?#]+)", location)
    if not m:
        return None, None
    tag = urllib.parse.unquote(m.group(1)).strip()
    if parse_version_tuple(tag) is None:
        return None, None
    release_url = (
        location
        if location.startswith("https://github.com/")
        else f"https://github.com/{repo}/releases/tag/{urllib.parse.quote(tag)}"
    )
    return tag, release_url


def _check_git_ls_remote_tag(
    repo: str, timeout: float = 5.0
) -> tuple[str | None, str | None]:
    """Fallback when a repository publishes stable tags without GitHub Releases."""
    proc = _run_git(
        ["ls-remote", "--tags", "--refs", f"https://github.com/{repo}.git"],
        timeout=timeout,
    )
    if proc.returncode != 0:
        return None, None
    best_tag: str | None = None
    best_tuple: tuple[int, ...] | None = None
    for line in proc.stdout.splitlines():
        parts = line.split("\t")
        if len(parts) != 2 or not parts[1].startswith("refs/tags/"):
            continue
        tag = parts[1][len("refs/tags/") :].strip()
        vt = parse_version_tuple(tag)
        if vt is not None and (best_tuple is None or vt > best_tuple):
            best_tuple = vt
            best_tag = tag
    if not best_tag:
        return None, None
    return best_tag, f"https://github.com/{repo}/releases/tag/{urllib.parse.quote(best_tag)}"


def check_github_repo_update(
    repo: str, local_version: str, user_agent: str, timeout: float = 5.0
) -> dict[str, Any]:
    result: dict[str, Any] = {
        "repo": repo,
        "localVersion": local_version,
        "latestTag": None,
        "latestVersion": None,
        "hasUpdate": False,
        "releaseUrl": f"https://github.com/{repo}/releases",
        "error": None,
    }
    should_fallback = False
    try:
        tag, release_url = _check_release_redirect(
            repo, user_agent=user_agent, timeout=timeout
        )
        if tag:
            result["latestTag"] = tag
            result["latestVersion"] = tag.lstrip("vV")
            if release_url:
                result["releaseUrl"] = release_url
            result["hasUpdate"] = is_newer_version(tag, local_version)
            return result
        should_fallback = True
    except urllib.error.HTTPError as exc:
        result["error"] = str(exc)
        if exc.code == 404:
            should_fallback = True
        else:
            return result
    except Exception as exc:
        result["error"] = str(exc)
        return result

    if not should_fallback:
        return result

    try:
        tag, release_url = _check_git_ls_remote_tag(repo, timeout=timeout)
        if tag:
            result["error"] = None
            result["latestTag"] = tag
            result["latestVersion"] = tag.lstrip("vV")
            if release_url:
                result["releaseUrl"] = release_url
            result["hasUpdate"] = is_newer_version(tag, local_version)
            return result
        if not result["error"]:
            result["error"] = "No stable releases or tags published"
    except Exception as exc:
        if not result["error"]:
            result["error"] = str(exc)
    return result


def check_updates(root: Path, force: bool = False) -> dict[str, Any]:
    cache_key = str(root)
    now = time.monotonic()
    if not force:
        with _UPDATE_CACHE_LOCK:
            cached = _UPDATE_CACHE.get(cache_key)
        if cached is not None:
            cached_at, ttl, cached_report = cached
            if now - cached_at < ttl:
                return {**cached_report, "cached": True}

    plugin_meta = read_json(root / "plugin.json", {"version": DEFAULT_PLUGIN_VERSION})
    upstream_meta = read_json(root / "UPSTREAM.json", {"upstream_version": DEFAULT_UPSTREAM_VERSION})
    local_version = str(plugin_meta.get("version") or DEFAULT_PLUGIN_VERSION)
    upstream_version = str(upstream_meta.get("upstream_version") or DEFAULT_UPSTREAM_VERSION)
    raw_repo = plugin_meta.get("repository")
    if isinstance(raw_repo, dict):
        raw_repo = raw_repo.get("url")
    plugin_repo = extract_github_repo(
        raw_repo if isinstance(raw_repo, str) else None, PLUGIN_REPO
    )
    upstream_repo = extract_github_repo(
        str(upstream_meta.get("upstream_methodology_repo") or ""),
        DEFAULT_UPSTREAM_REPO,
    )
    ua = f"antigravity-agent-presets/{local_version}"
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        plugin_fut = pool.submit(
            check_github_repo_update, plugin_repo, local_version, ua, 5.0
        )
        upstream_fut = pool.submit(
            check_github_repo_update, upstream_repo, upstream_version, ua, 5.0
        )
        plugin_status = plugin_fut.result()
        upstream_status = upstream_fut.result()
    is_git = (root / ".git").exists()
    update_cmd = (
        f"git -C {shlex.quote(str(root))} pull --ff-only"
        if is_git
        else f"agy plugin install https://github.com/{plugin_repo}"
    )
    report: dict[str, Any] = {
        "checkedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "cached": False,
        "plugin": plugin_status,
        "upstream": upstream_status,
        "canApplyUpdate": bool(plugin_status.get("hasUpdate") and plugin_status.get("latestTag")),
        "updateCommand": update_cmd,
    }
    has_err = bool(plugin_status["error"] or upstream_status["error"])
    with _UPDATE_CACHE_LOCK:
        _UPDATE_CACHE[cache_key] = (
            now,
            ERROR_CACHE_TTL_SEC if has_err else UPDATE_CACHE_TTL_SEC,
            report,
        )
    return report


def _load_auto_swarm_block(root: Path) -> str:
    """Read the Auto-Swarm rule snippet dynamically from profiles/auto-swarm.md."""
    snippet_path = root / "profiles" / "auto-swarm.md"
    if snippet_path.is_file():
        text = _normalize_text(snippet_path.read_bytes()).strip()
        if "<!-- antigravity-auto-swarm:start -->" in text and "<!-- antigravity-auto-swarm:end -->" in text:
            return text
    return FALLBACK_AUTO_SWARM_BLOCK


def _strip_auto_swarm_block(text: str) -> tuple[str, bool]:
    has_block = bool(_AUTO_SWARM_RE.search(text))
    if not has_block:
        return text.rstrip("\n"), False

    def _repl(match: re.Match[str]) -> str:
        start, end = match.span()
        if start > 0 and end < len(text):
            return "\n\n"
        return ""

    base = _AUTO_SWARM_RE.sub(_repl, text).strip("\n")
    return base, True


def _compose_rules_bytes(root: Path, base_text: str, auto_swarm: bool) -> bytes:
    cleaned, _ = _strip_auto_swarm_block(base_text.replace("\r\n", "\n"))
    if auto_swarm:
        block = _load_auto_swarm_block(root)
        return (cleaned + "\n\n" + block + "\n").encode("utf-8")
    return (cleaned + "\n").encode("utf-8")


def _detect_profile_for_preserve(root: Path) -> tuple[str, bool, bytes | None]:
    rules_path = root / "rules" / "AGENTS.md"
    if not rules_path.is_file():
        return "quality", True, None
    raw = rules_path.read_bytes()
    base_text, has_auto = _strip_auto_swarm_block(_normalize_text(raw))
    norm = re.sub(r"version:\s*[0-9.]+", "version: X", base_text)
    for name in PROFILE_DETECT_ORDER:
        p = root / "profiles" / f"{name}.md"
        if p.is_file() and _strip_version_comment(p.read_bytes()) == norm:
            return name, has_auto, raw
    return "custom", has_auto, raw


def _restore_preserved_profile(
    root: Path,
    saved_profile: str,
    saved_auto_swarm: bool,
    saved_rules_bytes: bytes | None,
) -> None:
    dst = root / "rules" / "AGENTS.md"
    if saved_profile in VALID_PROFILES:
        src = root / "profiles" / f"{saved_profile}.md"
        if src.is_file():
            composed = _compose_rules_bytes(
                root, src.read_text(encoding="utf-8"), saved_auto_swarm
            )
            if not dst.is_file() or dst.read_bytes() != composed:
                _atomic_write_bytes(dst, composed)
            return
    if saved_rules_bytes is not None:
        _atomic_write_bytes(dst, saved_rules_bytes)


def _apply_git_update(
    root: Path,
    saved_profile: str,
    saved_auto_swarm: bool,
    saved_rules_bytes: bytes | None,
) -> None:
    branch_proc = _run_git(["-C", str(root), "symbolic-ref", "-q", "HEAD"])
    if branch_proc.returncode != 0:
        raise RuntimeError(
            "Git repository is in detached HEAD state. Check out 'main' before updating."
        )
    upstream_proc = _run_git(
        ["-C", str(root), "rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]
    )
    if upstream_proc.returncode != 0:
        raise RuntimeError(
            "Current git branch has no upstream tracking branch configured."
        )
    head_before = _run_git(["-C", str(root), "rev-parse", "HEAD"]).stdout.strip()

    status_proc = _run_git(["-C", str(root), "status", "--porcelain", "-z"])
    if status_proc.returncode != 0:
        raise RuntimeError(status_proc.stderr.strip() or "git status failed")

    entries = status_proc.stdout.split("\0")
    dirty: list[str] = []
    idx = 0
    while idx < len(entries):
        entry = entries[idx]
        idx += 1
        if not entry or len(entry) < 4:
            continue
        xy = entry[:2]
        rel = entry[3:]
        if xy[0] in ("R", "C") or xy[1] in ("R", "C"):
            # Rename/copy entries consume a second NUL-terminated path
            idx += 1
        if rel == ".DS_Store":
            continue
        # Only ignore unstaged working-tree edits to rules/AGENTS.md (not staged index changes)
        if rel == "rules/AGENTS.md" and xy == " M":
            continue
        dirty.append(rel)
    if dirty:
        preview = ", ".join(dirty[:4]) + ("..." if len(dirty) > 4 else "")
        raise RuntimeError(
            f"Uncommitted local changes prevent safe git pull ({preview}). Commit or stash first."
        )

    try:
        checkout_proc = _run_git(["-C", str(root), "checkout", "HEAD", "--", "rules/AGENTS.md"])
        if checkout_proc.returncode != 0:
            raise RuntimeError(
                checkout_proc.stderr.strip()
                or checkout_proc.stdout.strip()
                or "git checkout rules/AGENTS.md failed"
            )
        pull_proc = _run_git(["-C", str(root), "pull", "--ff-only"], timeout=30.0)
        if pull_proc.returncode != 0:
            raise RuntimeError(
                pull_proc.stderr.strip() or pull_proc.stdout.strip() or "git pull failed"
            )
    except Exception:
        if saved_rules_bytes is not None:
            try:
                _atomic_write_bytes(root / "rules" / "AGENTS.md", saved_rules_bytes)
            except OSError:
                pass
        raise

    _restore_preserved_profile(root, saved_profile, saved_auto_swarm, saved_rules_bytes)
    head_after = _run_git(["-C", str(root), "rev-parse", "HEAD"]).stdout.strip()
    if head_before and head_after and head_before == head_after:
        raise RuntimeError(
            "Git pull completed with no new commits on the tracked branch (remote may not have the new release commit yet)."
        )


def _download_tarball(
    url: str,
    user_agent: str,
    timeout: float = 20.0,
    allow_file_uri: bool = False,
) -> bytes:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme == "file" and allow_file_uri:
        opener = urllib.request.build_opener()
    else:
        if parsed.scheme != "https" or (parsed.hostname or "").lower() not in ALLOWED_ARCHIVE_HOSTS:
            raise RuntimeError(f"Refusing untrusted archive URL: {parsed.scheme}://{parsed.hostname}")
        opener = urllib.request.build_opener(_SafeGitHubRedirect)

    req = urllib.request.Request(url, headers={"User-Agent": user_agent})
    with opener.open(req, timeout=timeout) as resp:
        chunks: list[bytes] = []
        total = 0
        while True:
            chunk = resp.read(65536)
            if not chunk:
                break
            total += len(chunk)
            if total > MAX_TARBALL_BYTES:
                raise RuntimeError("Release archive exceeded 25 MiB compressed safety limit.")
            chunks.append(chunk)
        return b"".join(chunks)


def _safe_extract_tarball(tar_bytes: bytes, dest_dir: Path) -> Path:
    dest_resolved = dest_dir.resolve()
    total_uncompressed = 0
    member_count = 0
    with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode="r|gz") as tf:
        while (m := tf.next()) is not None:
            member_count += 1
            if member_count > MAX_TAR_MEMBERS:
                raise RuntimeError(
                    f"Release archive exceeded {MAX_TAR_MEMBERS} member safety limit."
                )
            if m.issym() or m.islnk() or m.isdev():
                raise RuntimeError(f"Refusing unsafe archive entry (link/device): {m.name}")
            if m.size < 0 or m.size > MAX_UNCOMPRESSED_BYTES:
                raise RuntimeError(
                    "Release archive exceeded 50 MiB uncompressed safety limit."
                )
            if total_uncompressed + m.size > MAX_UNCOMPRESSED_BYTES:
                raise RuntimeError(
                    "Release archive exceeded 50 MiB uncompressed safety limit."
                )
            if not (m.isfile() or m.isdir()):
                continue
            target = (dest_dir / m.name).resolve()
            if target != dest_resolved and not target.is_relative_to(dest_resolved):
                raise RuntimeError(f"Refusing path-traversal archive entry: {m.name}")
            if m.isdir():
                target.mkdir(parents=True, exist_ok=True)
            elif m.isfile():
                target.parent.mkdir(parents=True, exist_ok=True)
                extracted = tf.extractfile(m)
                if extracted is None:
                    raise RuntimeError(f"Could not read file from archive: {m.name}")
                with extracted, target.open("wb") as out_f:
                    while True:
                        chunk = extracted.read(65536)
                        if not chunk:
                            break
                        total_uncompressed += len(chunk)
                        if total_uncompressed > MAX_UNCOMPRESSED_BYTES:
                            raise RuntimeError(
                                "Release archive exceeded 50 MiB uncompressed safety limit."
                            )
                        out_f.write(chunk)
    if member_count == 0:
        raise RuntimeError("Release archive is empty.")
    top_dirs = [p for p in dest_dir.iterdir() if p.is_dir()]
    if len(top_dirs) != 1:
        raise RuntimeError("Unexpected archive structure (expected single root directory).")
    return top_dirs[0]


def _apply_tarball_update(
    root: Path,
    repo: str,
    tag: str,
    expected_plugin_name: str,
    user_agent: str,
    saved_profile: str,
    saved_auto_swarm: bool,
    saved_rules_bytes: bytes | None,
    tarball_url_override: str | None = None,
) -> None:
    if not re.fullmatch(r"[A-Za-z0-9._-]+", tag):
        raise ValueError(f"Invalid release tag: {tag}")
    url = tarball_url_override or (
        f"https://github.com/{repo}/archive/refs/tags/{urllib.parse.quote(tag)}.tar.gz"
    )
    tar_bytes = _download_tarball(
        url,
        user_agent=user_agent,
        allow_file_uri=bool(tarball_url_override),
    )
    tmp_dir = Path(tempfile.mkdtemp(prefix="agp-update-"))
    try:
        stage = _safe_extract_tarball(tar_bytes, tmp_dir)
        # Validate release bundle integrity before touching installed files.
        required_files = [
            stage / "plugin.json",
            stage / "mcp_config.json",
            stage / "profiles" / "quality.md",
            stage / "profiles" / "balance.md",
            stage / "profiles" / "extra-quality.md",
            stage / "skills" / "auto-swarm" / "SKILL.md",
            stage / "ui" / "app.html",
            stage / "bin" / "presets-mcp-server.py",
        ]
        for req_path in required_files:
            if not req_path.is_file():
                raise RuntimeError(
                    f"Release archive missing required file: {req_path.relative_to(stage)}"
                )
        if not list((stage / "agents").glob("*.md")):
            raise RuntimeError("Release archive missing agent definitions in agents/.")

        new_manifest = json.loads((stage / "plugin.json").read_text(encoding="utf-8"))
        if not isinstance(new_manifest, dict):
            raise RuntimeError("Invalid plugin.json in release archive (expected JSON object).")
        if new_manifest.get("name") != expected_plugin_name:
            raise RuntimeError(
                f"Manifest plugin name mismatch: expected '{expected_plugin_name}', got '{new_manifest.get('name')}'."
            )
        manifest_version = parse_version_tuple(str(new_manifest.get("version") or ""))
        if manifest_version is None:
            raise RuntimeError(
                f"Invalid version in release plugin.json: {new_manifest.get('version')!r}"
            )
        tag_version = parse_version_tuple(tag)
        if tag_version is None or manifest_version != tag_version:
            raise RuntimeError(
                f"Release version mismatch: tag '{tag}' does not match plugin.json version '{new_manifest.get('version')}'."
            )
        new_mcp = json.loads((stage / "mcp_config.json").read_text(encoding="utf-8"))
        if not isinstance(new_mcp, dict) or not isinstance(new_mcp.get("mcpServers"), dict):
            raise RuntimeError("Invalid mcp_config.json in release archive.")

        # Transactional in-place file sync with rollback on any error.
        # Avoids directory renames (dst_dir.rename), which fail with WinError 5
        # on Windows when any process holds a handle inside the directory.
        file_backups: list[tuple[Path, bytes | None]] = []
        created_dirs: list[Path] = []
        try:
            for rel_dir in MANAGED_DIRS:
                for suffix in (".old", ".new"):
                    leftover = root / f".{rel_dir}{suffix}"
                    if _is_link_or_junction(leftover):
                        raise RuntimeError(
                            f"Refusing to remove symlink or junction path: {leftover.relative_to(root)}"
                        )
                    if leftover.exists():
                        _rmtree_safe(leftover, ignore_errors=True)
                src_dir = stage / rel_dir
                if not src_dir.is_dir():
                    continue
                dst_dir = root / rel_dir
                if _is_link_or_junction(dst_dir) or (dst_dir.exists() and not dst_dir.is_dir()):
                    raise RuntimeError(
                        f"Refusing to update symlink, junction, or non-directory path: {dst_dir.relative_to(root)}"
                    )
                if not dst_dir.exists():
                    dst_dir.mkdir(parents=True, exist_ok=True)
                    created_dirs.append(dst_dir)

                src_rel_files: set[Path] = set()
                src_rel_dirs: set[Path] = set()
                synced_file_inodes: set[tuple[int, int]] = set()
                synced_dir_inodes: set[tuple[int, int]] = set()
                dst_dir_id = _path_identity(dst_dir)
                if dst_dir_id is not None:
                    synced_dir_inodes.add(dst_dir_id)

                for entry in sorted(src_dir.rglob("*")):
                    rel_path = entry.relative_to(src_dir)
                    if entry.is_dir():
                        src_rel_dirs.add(rel_path)
                        dst_sub = dst_dir / rel_path
                        if not _is_link_or_junction(dst_sub):
                            sub_id = _path_identity(dst_sub)
                            if sub_id is not None:
                                synced_dir_inodes.add(sub_id)
                        continue
                    if not entry.is_file():
                        continue
                    src_rel_files.add(rel_path)
                    for rel_parent in rel_path.parents:
                        if rel_parent != Path("."):
                            src_rel_dirs.add(rel_parent)

                    rel_parents: list[Path] = []
                    cur = dst_dir
                    for part in rel_path.parts[:-1]:
                        cur = cur / part
                        if _is_link_or_junction(cur) or (cur.exists() and not cur.is_dir()):
                            raise RuntimeError(
                                f"Refusing to traverse symlink, junction, or non-directory path: {cur.relative_to(root)}"
                            )
                        cur_id = _path_identity(cur)
                        if cur_id is not None:
                            synced_dir_inodes.add(cur_id)
                        rel_parents.append(cur)

                    dst_file = dst_dir / rel_path
                    if _is_link_or_junction(dst_file) or (dst_file.exists() and not dst_file.is_file()):
                        raise RuntimeError(
                            f"Refusing to update symlink, junction, or non-file path: {dst_file.relative_to(root)}"
                        )

                    src_bytes = entry.read_bytes()
                    prev = dst_file.read_bytes() if dst_file.is_file() else None
                    if prev == src_bytes:
                        dst_file_id = _path_identity(dst_file)
                        if dst_file_id is not None:
                            synced_file_inodes.add(dst_file_id)
                        continue

                    file_backups.append((dst_file, prev))
                    for parent_dir in rel_parents:
                        if not parent_dir.exists():
                            parent_dir.mkdir(exist_ok=True)
                            created_dirs.append(parent_dir)
                        parent_id = _path_identity(parent_dir)
                        if parent_id is not None:
                            synced_dir_inodes.add(parent_id)
                    _atomic_write_bytes(dst_file, src_bytes)
                    dst_file_id = _path_identity(dst_file)
                    if dst_file_id is not None:
                        synced_file_inodes.add(dst_file_id)

                candidate_stale_dirs: list[Path] = []
                for dirpath, dirnames, filenames in os.walk(
                    dst_dir, topdown=True, followlinks=False
                ):
                    cur_dir = Path(dirpath)
                    rel_cur_dir = cur_dir.relative_to(dst_dir)
                    if _is_link_or_junction(cur_dir) or _has_pycache_part(rel_cur_dir):
                        dirnames[:] = []
                        continue
                    kept_dirnames: list[str] = []
                    for dname in sorted(dirnames):
                        sub_dir = cur_dir / dname
                        rel_sub = sub_dir.relative_to(dst_dir)
                        if _is_link_or_junction(sub_dir) or _has_pycache_part(rel_sub):
                            continue
                        kept_dirnames.append(dname)
                        if rel_sub not in src_rel_dirs:
                            sub_id = _path_identity(sub_dir)
                            if sub_id is None or sub_id not in synced_dir_inodes:
                                candidate_stale_dirs.append(sub_dir)
                    dirnames[:] = kept_dirnames
                    for fname in sorted(filenames):
                        old_file = cur_dir / fname
                        if _is_link_or_junction(old_file) or not old_file.is_file():
                            continue
                        rel_file = old_file.relative_to(dst_dir)
                        if _is_ignored_runtime_path(rel_file) or rel_file in src_rel_files:
                            continue
                        old_id = _path_identity(old_file)
                        if old_id is not None and old_id in synced_file_inodes:
                            continue
                        file_backups.append((old_file, old_file.read_bytes()))
                        _unlink_safe(old_file)

                for sub_dir in sorted(
                    candidate_stale_dirs, key=lambda p: len(p.parts), reverse=True
                ):
                    try:
                        sub_dir.rmdir()
                    except OSError:
                        pass

            for rel_file in (*MANAGED_FILES, "plugin.json"):
                src_file = stage / rel_file
                if not src_file.is_file():
                    continue
                dst_file = root / rel_file
                if _is_link_or_junction(dst_file) or (dst_file.exists() and not dst_file.is_file()):
                    raise RuntimeError(
                        f"Refusing to update symlink, junction, or non-file path: {dst_file.relative_to(root)}"
                    )
                src_bytes = src_file.read_bytes()
                prev = dst_file.read_bytes() if dst_file.is_file() else None
                if prev == src_bytes:
                    continue
                file_backups.append((dst_file, prev))
                _atomic_write_bytes(dst_file, src_bytes)

            server_script = root / "bin" / "presets-mcp-server.py"
            if os.name != "nt" and server_script.is_file():
                server_script.chmod(0o755)
            _restore_preserved_profile(root, saved_profile, saved_auto_swarm, saved_rules_bytes)
        except Exception:
            for dst_file, prev in reversed(file_backups):
                try:
                    if prev is None:
                        if dst_file.exists() or _is_link_or_junction(dst_file):
                            _unlink_safe(dst_file)
                    elif not dst_file.is_file() or dst_file.read_bytes() != prev:
                        dst_file.parent.mkdir(parents=True, exist_ok=True)
                        _atomic_write_bytes(dst_file, prev)
                except OSError:
                    pass
            for created_dir in reversed(created_dirs):
                try:
                    created_dir.rmdir()
                except OSError:
                    pass
            if saved_rules_bytes is not None:
                rules_path = root / "rules" / "AGENTS.md"
                try:
                    if not rules_path.is_file() or rules_path.read_bytes() != saved_rules_bytes:
                        _atomic_write_bytes(rules_path, saved_rules_bytes)
                except OSError:
                    pass
            raise
    finally:
        _rmtree_safe(tmp_dir, ignore_errors=True)


def apply_plugin_update(root: Path) -> dict[str, Any]:
    with _mutation_lock(root):
        plugin_meta = read_json(
            root / "plugin.json",
            {"name": "antigravity-agent-presets", "version": DEFAULT_PLUGIN_VERSION},
        )
        old_version = str(plugin_meta.get("version") or DEFAULT_PLUGIN_VERSION)
        expected_name = str(plugin_meta.get("name") or "antigravity-agent-presets")
        report = check_updates(root, force=True)
        p = report["plugin"]
        if p.get("error"):
            raise RuntimeError(f"Update check failed: {p['error']}")
        if not p.get("hasUpdate") or not p.get("latestTag"):
            raise RuntimeError(f"Already on latest version (v{old_version}).")

        saved_profile, saved_auto_swarm, saved_rules_bytes = _detect_profile_for_preserve(root)
        server_path = root / "bin" / "presets-mcp-server.py"
        sha_before = _file_sha256(server_path)
        is_git = (root / ".git").exists()

        if is_git:
            _apply_git_update(root, saved_profile, saved_auto_swarm, saved_rules_bytes)
            method = "git"
        else:
            _apply_tarball_update(
                root=root,
                repo=p["repo"],
                tag=p["latestTag"],
                expected_plugin_name=expected_name,
                user_agent=f"antigravity-agent-presets/{old_version}",
                saved_profile=saved_profile,
                saved_auto_swarm=saved_auto_swarm,
                saved_rules_bytes=saved_rules_bytes,
            )
            method = "tarball"

        with _UPDATE_CACHE_LOCK:
            _UPDATE_CACHE.pop(str(root), None)
        sha_after = _file_sha256(server_path)
        server_changed = bool(sha_before and sha_after and sha_before != sha_after)
        new_state = build_state(root)
        new_version = new_state["version"]
        return {
            "oldVersion": old_version,
            "newVersion": new_version,
            "method": method,
            "preservedProfile": saved_profile,
            "serverChanged": server_changed,
            "state": new_state,
        }


def detect_active_profile(root: Path) -> tuple[str, bool, int]:
    rules_path = root / "rules" / "AGENTS.md"
    if not rules_path.is_file():
        return "custom", False, 0
    rules_bytes = rules_path.read_bytes()
    base_text, auto_swarm = _strip_auto_swarm_block(_normalize_text(rules_bytes))
    for name in PROFILE_DETECT_ORDER:
        profile_path = root / "profiles" / f"{name}.md"
        if profile_path.is_file() and _normalize_text(profile_path.read_bytes()) == base_text:
            return name, auto_swarm, len(rules_bytes)
    return "custom", auto_swarm, len(rules_bytes)


def parse_agent_file(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8")
    name = path.stem
    description = ""
    tools: list[str] = []
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, flags=re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" not in line:
                continue
            k, v = line.split(":", 1)
            k = k.strip()
            v = v.strip()
            if k == "name" and v:
                name = v.strip("\"'")
            elif k == "description":
                description = v.strip("\"'")
            elif k == "tools":
                inner = v.strip()
                if inner.startswith("[") and inner.endswith("]"):
                    tools = [
                        item.strip().strip("\"'")
                        for item in inner[1:-1].split(",")
                        if item.strip()
                    ]
    write_tools = {"edit_file", "write_file", "run_command"}
    read_only = not any(t in write_tools for t in tools)
    return {
        "name": name,
        "description": description,
        "readOnly": read_only,
        "tools": tools,
    }


def load_roles(root: Path) -> list[dict[str, Any]]:
    agents_dir = root / "agents"
    if not agents_dir.is_dir():
        return []
    by_name: dict[str, dict[str, Any]] = {}
    for md in sorted(agents_dir.glob("*.md")):
        info = parse_agent_file(md)
        by_name[info["name"]] = info
    ordered = [by_name[r] for r in ROLE_ORDER if r in by_name]
    for k in sorted(by_name):
        if k not in ROLE_ORDER:
            ordered.append(by_name[k])
    return ordered


def load_routing(
    root: Path,
    version: str = DEFAULT_PLUGIN_VERSION,
    upstream_version: str = DEFAULT_UPSTREAM_VERSION,
) -> list[dict[str, Any]]:
    sorted_routing = sorted(
        (root / "benchmarks").glob("routing-*.csv"),
        key=lambda p: (
            parse_version_tuple(p.stem.removeprefix("routing-")) or (0,),
            p.name,
        ),
        reverse=True,
    )
    candidates = list(
        dict.fromkeys(
            [
                root / "benchmarks" / f"routing-{version}.csv",
                *sorted_routing,
                root / "benchmarks" / f"routing-{upstream_version}.csv",
            ]
        )
    )
    csv_path = next((p for p in candidates if p.is_file()), None)
    if not csv_path:
        return []
    rows: list[dict[str, Any]] = []
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            rows.append(
                {
                    "id": row.get("id", ""),
                    "category": row.get("category", ""),
                    "scenario": row.get("scenario", ""),
                    "role": row.get("role", ""),
                    "balance": row.get("balance", ""),
                    "quality": row.get("quality", ""),
                    "extra_quality": row.get("extra-quality", ""),
                    "invoke_subagent": row.get("invoke_subagent") or row.get("invoke_subagent_collapse", ""),
                    "benchmark": row.get("benchmark", ""),
                    "qualification": row.get("qualification", ""),
                    "parent": row.get("parent", ""),
                    "conditional": str(row.get("conditional", "")).lower() == "true",
                }
            )
    return rows


def load_antigravity_cli_panel(root: Path) -> dict[str, Any] | None:
    cli_path = root / "benchmarks" / "antigravity-agent-2.1.csv"
    if not cli_path.is_file():
        return None
    raw_points: list[dict[str, Any]] = []
    with cli_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            model = row.get("model", "")
            effort = row.get("effort", "")
            family = model.replace("gemini-4-", "").replace("gemini-", "").capitalize()
            try:
                quality = float(row["index_v2_1_score_fraction"])
                cost = float(row["index_mean_api_usd_per_task"])
            except (KeyError, TypeError, ValueError):
                continue
            raw_sec = row.get("index_mean_agent_wall_time_seconds", "")
            try:
                seconds = round(float(raw_sec), 1) if raw_sec not in ("", None) else None
            except ValueError:
                seconds = None
            raw_points.append(
                {
                    "pair": f"{family}/{effort}",
                    "model": model,
                    "effort": effort,
                    "quality": quality,
                    "usd_per_task": cost,
                    "seconds": seconds,
                    "pareto": True,
                }
            )
    if not raw_points:
        return None
    for pt in raw_points:
        dominated = any(
            (o["quality"] >= pt["quality"] and o["usd_per_task"] <= pt["usd_per_task"])
            and (o["quality"] > pt["quality"] or o["usd_per_task"] < pt["usd_per_task"])
            for o in raw_points
        )
        pt["pareto"] = not dominated
    raw_points.sort(key=lambda p: p["quality"], reverse=True)
    return {
        "slug": "antigravity-agent-2-1",
        "label": "Antigravity CLI v2.1",
        "unit": "fraction",
        "points": raw_points,
    }


def _load_v080_picks(root: Path, version: str = DEFAULT_PLUGIN_VERSION) -> dict[str, dict[str, Any]]:
    results_dir = root / "benchmarks" / "results"
    sorted_sens = sorted(
        results_dir.glob("sensitivity-v*.csv"),
        key=lambda p: (
            parse_version_tuple(p.stem.removeprefix("sensitivity-v")) or (0,),
            p.name,
        ),
        reverse=True,
    )
    candidates = list(
        dict.fromkeys(
            [
                results_dir / f"sensitivity-v{version}.csv",
                *sorted_sens,
                results_dir / "sensitivity-v0.11.0.1.csv",
                results_dir / "sensitivity-v0.10.0.csv",
                results_dir / "sensitivity-v0.8.0.csv",
            ]
        )
    )
    sens_path = next((p for p in candidates if p.is_file()), None)
    picks: dict[str, dict[str, Any]] = {}
    if sens_path is None:
        return picks
    with sens_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            panel = row.get("panel", "")
            tier = row.get("tier", "")
            pick = row.get("pick", "")
            if panel and tier in VALID_PROFILES and pick:
                tkey = TIER_KEY_MAP[tier]
                entry = picks.setdefault(panel, {})
                entry[tkey] = pick
                if row.get("mode"):
                    entry["mode"] = row["mode"]
                if row.get("weight"):
                    entry[f"{tkey}Weight"] = row["weight"]
                if row.get("alternatives"):
                    entry[f"{tkey}Alternatives"] = row["alternatives"]
                if row.get("worker_pool_pick"):
                    entry[f"{tkey}WorkerPick"] = row["worker_pool_pick"]
    return picks


def _pick_payload(info: dict[str, Any]) -> tuple[dict[str, str], dict[str, Any]]:
    compat: dict[str, str] = {}
    if "balance" in info:
        compat["balance"] = str(info["balance"])
    if "quality" in info:
        compat["quality"] = str(info["quality"])
    return compat, dict(info)


def _load_automation_violations(root: Path) -> dict[str, int]:
    comp_path = root / "benchmarks" / "data" / "components.csv"
    violations: dict[str, int] = {}
    if not comp_path.is_file():
        return violations
    with comp_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            pair = row.get("pair", "")
            raw_v = row.get("automation_violations_total", "")
            if pair and raw_v:
                try:
                    violations[pair] = int(round(float(raw_v)))
                except ValueError:
                    pass
    return violations


def load_benchmarks(root: Path, version: str = DEFAULT_PLUGIN_VERSION) -> list[dict[str, Any]]:
    panels: list[dict[str, Any]] = []
    sens_picks = _load_v080_picks(root, version)
    cli_panel = load_antigravity_cli_panel(root)
    if cli_panel:
        if "CLI:Index" in sens_picks:
            compat, full = _pick_payload(sens_picks["CLI:Index"])
            cli_panel["v080"] = compat
            cli_panel["v010"] = full
        panels.append(cli_panel)

    comp_path = root / "benchmarks" / "results" / "comparisons.csv"
    if not comp_path.is_file():
        return panels
    auto_violations = _load_automation_violations(root)
    by_bench: dict[str, dict[str, Any]] = {}
    with comp_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            slug = row.get("benchmark", "")
            pair = row.get("pair", "")
            if pair not in KEY_PAIRS:
                continue
            try:
                quality = float(row["quality"])
            except (KeyError, TypeError, ValueError):
                continue
            raw_cost = row.get("usd_per_task", "")
            try:
                cost = float(raw_cost) if raw_cost not in ("", None) else None
            except ValueError:
                cost = None
            raw_sec = row.get("eval_time_per_task_sec", "")
            try:
                seconds = round(float(raw_sec), 1) if raw_sec not in ("", None) else None
            except ValueError:
                seconds = None
            entry = by_bench.setdefault(
                slug,
                {
                    "unit": row.get("metric_unit", ""),
                    "points_map": {},
                },
            )
            pt: dict[str, Any] = {
                "pair": pair,
                "model": row.get("model", ""),
                "effort": row.get("effort", ""),
                "quality": quality,
                "usd_per_task": cost,
                "seconds": seconds,
                "pareto": str(row.get("pareto_observed_set", "")).lower() == "true",
            }
            if slug in ("automationbench-aa", "automation-strict") and pair in auto_violations:
                pt["violations"] = auto_violations[pair]
            entry["points_map"][pair] = pt
    for slug, label in BENCHMARK_PANELS:
        info = by_bench.get(slug)
        if slug == "automationbench-aa" and not info and "automation-strict" in by_bench:
            slug = "automation-strict"
            label = "AutomationBench Strict"
            info = by_bench[slug]
        if not info:
            continue
        points = [info["points_map"][p] for p in KEY_PAIRS if p in info["points_map"]]
        panel_obj: dict[str, Any] = {
            "slug": slug,
            "label": label,
            "unit": info["unit"],
            "points": points,
        }
        if slug in sens_picks:
            compat, full = _pick_payload(sens_picks[slug])
            panel_obj["v080"] = compat
            panel_obj["v010"] = full
        panels.append(panel_obj)
    return panels


def build_state(root: Path, message: str | None = None) -> dict[str, Any]:
    plugin_meta = read_json(root / "plugin.json", {"version": DEFAULT_PLUGIN_VERSION})
    upstream_meta = read_json(root / "UPSTREAM.json", {"upstream_version": DEFAULT_UPSTREAM_VERSION})
    version = str(plugin_meta.get("version") or DEFAULT_PLUGIN_VERSION)
    upstream_version = str(upstream_meta.get("upstream_version") or DEFAULT_UPSTREAM_VERSION)
    active_profile, auto_swarm, rules_bytes = detect_active_profile(root)
    rules_uri = (root / "rules" / "AGENTS.md").resolve().as_uri()
    state: dict[str, Any] = {
        "version": version,
        "upstreamVersion": upstream_version,
        "activeProfile": active_profile,
        "autoSwarm": auto_swarm,
        "rulesBytes": rules_bytes,
        "rulesUri": rules_uri,
        "updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "roles": load_roles(root),
        "routing": load_routing(root, version, upstream_version),
        "benchmarks": load_benchmarks(root, version),
    }
    if message:
        state["message"] = message
    return state


def apply_profile(root: Path, profile: Any) -> dict[str, Any]:
    if not isinstance(profile, str) or profile not in VALID_PROFILES:
        raise ValueError("Invalid profile: expected 'balance', 'quality', or 'extra-quality'.")
    with _mutation_lock(root):
        src = root / "profiles" / f"{profile}.md"
        if not src.is_file():
            raise FileNotFoundError(f"Profile template not found: {src.name}")
        rules_path = root / "rules" / "AGENTS.md"
        if rules_path.is_file():
            _, current_auto_swarm, _ = detect_active_profile(root)
        else:
            current_auto_swarm = True
        data = _compose_rules_bytes(root, src.read_text(encoding="utf-8"), current_auto_swarm)
        _atomic_write_bytes(rules_path, data)
        label = PROFILE_LABELS[profile]
        return build_state(
            root,
            message=f"Switched rules/AGENTS.md to {label} ({len(data):,} B) — takes effect next turn.",
        )


def apply_auto_swarm(root: Path, enabled: Any) -> dict[str, Any]:
    if not isinstance(enabled, bool):
        raise ValueError("Invalid enabled flag: expected boolean.")
    with _mutation_lock(root):
        rules_path = root / "rules" / "AGENTS.md"
        if rules_path.is_file():
            base_text = rules_path.read_text(encoding="utf-8")
        else:
            fallback = root / "profiles" / "quality.md"
            base_text = fallback.read_text(encoding="utf-8") if fallback.is_file() else ""
        data = _compose_rules_bytes(root, base_text, enabled)
        _atomic_write_bytes(rules_path, data)
        status = "ON" if enabled else "OFF"
        return build_state(
            root,
            message=f"Auto-Swarm set to {status} ({len(data):,} B) — takes effect next turn.",
        )


def get_tools_list() -> list[dict[str, Any]]:
    return [
        {
            "name": "open_presets",
            "title": "Gemini 4 Presets",
            "description": (
                "Open the interactive Gemini 4 & Helium Presets panel to switch between Balance, "
                "Quality, and Extra Quality profiles (v0.11.0.2, upstream v0.11.0, strict Gemini-only "
                "10-tier pool: Helium/L,M,H,X + Hydrogen/L,H + Neon/L,M,H,X, IIA k=0.05/0.025/0.0125), toggle "
                "Auto-Swarm Mode, inspect the live 38-case decision tree, 39-row 3-preset routing "
                "matrix, 8 least-privilege roles, AA IIA + C/p benchmarks (score, cost, time & "
                "violations), and check/apply updates."
            ),
            "inputSchema": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": True,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"resourceUri": APP_URI},
                "com.google.antigravity/ui": {
                    "entrypoints": [
                        {"type": "aux_pane", "title": "Gemini 4 Presets"},
                        {"type": "global", "title": "Gemini 4 Presets"},
                    ]
                },
            },
        },
        {
            "name": "app_get_state",
            "title": "Read Gemini 4 Presets State",
            "description": "Return the current active profile, Auto-Swarm flag, roles, routing rows, and AA benchmark panels.",
            "inputSchema": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": True,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
        {
            "name": "app_set_profile",
            "title": "Switch Gemini 4 Profile",
            "description": "Atomically switch rules/AGENTS.md to 'balance', 'quality', or 'extra-quality' while preserving Auto-Swarm.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "profile": {
                        "type": "string",
                        "enum": ["balance", "quality", "extra-quality"],
                        "description": "Target Gemini 4 preset profile.",
                    }
                },
                "required": ["profile"],
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": False,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
        {
            "name": "app_set_auto_swarm",
            "title": "Toggle Auto-Swarm Mode",
            "description": "Enable or disable automatic complexity-based /swarm activation in rules/AGENTS.md.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "enabled": {
                        "type": "boolean",
                        "description": "Whether Auto-Swarm Mode is enabled.",
                    }
                },
                "required": ["enabled"],
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": False,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
        {
            "name": "app_check_updates",
            "title": "Check GitHub Updates",
            "description": (
                "Check GitHub Releases for newer stable versions of antigravity-agent-presets "
                "and upstream codex-agent-presets (read-only, 1-hour cache unless force=true)."
            ),
            "inputSchema": {
                "type": "object",
                "properties": {
                    "force": {
                        "type": "boolean",
                        "description": "Bypass the in-process update cache and query GitHub live.",
                    }
                },
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": True,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": True,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
        {
            "name": "app_apply_update",
            "title": "Apply Plugin Update",
            "description": (
                "Update antigravity-agent-presets to the latest stable GitHub Release "
                "(git pull --ff-only for git clones, verified release tarball for non-git installs) "
                "while preserving the active Balance/Quality/Extra Quality/custom profile and Auto-Swarm state."
            ),
            "inputSchema": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": False,
                "destructiveHint": False,
                "idempotentHint": False,
                "openWorldHint": True,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
    ]


def resolve_html_path(root: Path) -> Path:
    override = os.environ.get("ANTIGRAVITY_PRESETS_HTML")
    if override:
        p = Path(override).expanduser().resolve()
        if p.is_file():
            return p
    return root / "ui" / "app.html"


def handle_request(root: Path, req: dict[str, Any]) -> dict[str, Any] | None:
    req_id = req.get("id")
    method = req.get("method", "")
    params = req.get("params") or {}

    if req_id is None:
        return None

    def ok(result: dict[str, Any]) -> dict[str, Any]:
        return {"jsonrpc": "2.0", "id": req_id, "result": result}

    def err(code: int, message: str) -> dict[str, Any]:
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": code, "message": message}}

    if method == "initialize":
        proto = params.get("protocolVersion") or "2025-06-18"
        plugin_meta = read_json(root / "plugin.json", {"version": DEFAULT_PLUGIN_VERSION})
        return ok(
            {
                "protocolVersion": proto,
                "capabilities": {
                    "tools": {"listChanged": False},
                    "resources": {"subscribe": False, "listChanged": False},
                },
                "serverInfo": {
                    "name": "antigravity-agent-presets-ui",
                    "version": str(plugin_meta.get("version") or DEFAULT_PLUGIN_VERSION),
                },
            }
        )

    if method == "ping":
        return ok({})

    if method == "resources/list":
        return ok(
            {
                "resources": [
                    {
                        "uri": APP_URI,
                        "name": "Gemini 4 Presets UI",
                        "description": "Interactive control panel for switching Gemini 4 routing profiles.",
                        "mimeType": APP_MIME,
                        "_meta": {"ui": {"prefersBorder": False}},
                    }
                ]
            }
        )

    if method == "resources/read":
        uri = params.get("uri")
        if uri != APP_URI:
            return err(-32602, f"Unknown resource URI: {uri}")
        html_path = resolve_html_path(root)
        if not html_path.is_file():
            return err(-32603, "Bundled UI missing at ui/app.html")
        return ok(
            {
                "contents": [
                    {
                        "uri": APP_URI,
                        "mimeType": APP_MIME,
                        "text": html_path.read_text(encoding="utf-8"),
                        "_meta": {"ui": {"prefersBorder": False}},
                    }
                ]
            }
        )

    if method == "tools/list":
        return ok({"tools": get_tools_list()})

    if method == "tools/call":
        name = params.get("name")
        arguments = params.get("arguments") or {}
        if not isinstance(arguments, dict):
            return err(-32602, "Tool arguments must be a JSON object.")

        if name == "open_presets":
            state = build_state(root)
            auto_str = "ON" if state["autoSwarm"] else "OFF"
            summary = (
                f"Gemini 4 Presets v{state['version']} — active profile: {state['activeProfile']}, "
                f"auto-swarm: {auto_str} "
                f"({len(state['roles'])} roles, {len(state['routing'])} routes, "
                f"{len(state['benchmarks'])} AA benchmark panels). "
                "Use the interactive panel to switch profiles or toggle Auto-Swarm."
            )
            return ok(
                {
                    "content": [{"type": "text", "text": summary}],
                    "structuredContent": state,
                }
            )

        if name == "app_get_state":
            state = build_state(root)
            return ok(
                {
                    "content": [
                        {
                            "type": "text",
                            "text": f"Active profile: {state['activeProfile']}, auto-swarm: {'ON' if state['autoSwarm'] else 'OFF'}",
                        }
                    ],
                    "structuredContent": state,
                }
            )

        if name == "app_set_profile":
            try:
                state = apply_profile(root, arguments.get("profile"))
            except (ValueError, FileNotFoundError) as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": str(exc)}],
                    }
                )
            except Exception as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": f"Failed to write profile: {exc}"}],
                    }
                )
            return ok(
                {
                    "content": [{"type": "text", "text": state.get("message", "Profile updated.")}],
                    "structuredContent": state,
                }
            )

        if name == "app_set_auto_swarm":
            try:
                state = apply_auto_swarm(root, arguments.get("enabled"))
            except ValueError as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": str(exc)}],
                    }
                )
            except Exception as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": f"Failed to toggle Auto-Swarm: {exc}"}],
                    }
                )
            return ok(
                {
                    "content": [{"type": "text", "text": state.get("message", "Auto-Swarm updated.")}],
                    "structuredContent": state,
                }
            )

        if name == "app_check_updates":
            raw_force = arguments.get("force", False)
            if not isinstance(raw_force, bool):
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": "Invalid 'force' parameter: expected boolean."}],
                    }
                )
            report = check_updates(root, force=raw_force)
            p = report["plugin"]
            u = report["upstream"]
            summary = (
                f"Plugin {p['localVersion']} -> {p['latestVersion'] or 'error'} "
                f"(update={p['hasUpdate']}); "
                f"Upstream {u['localVersion']} -> {u['latestVersion'] or 'error'} "
                f"(update={u['hasUpdate']})"
            )
            return ok(
                {
                    "content": [{"type": "text", "text": summary}],
                    "structuredContent": report,
                }
            )

        if name == "app_apply_update":
            try:
                res = apply_plugin_update(root)
            except Exception as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": str(exc)}],
                    }
                )
            msg = (
                f"Updated v{res['oldVersion']} -> v{res['newVersion']} via {res['method']} "
                f"(preserved {res['preservedProfile']})."
            )
            return ok(
                {
                    "content": [{"type": "text", "text": msg}],
                    "structuredContent": res,
                }
            )

        return err(-32602, f"Unknown tool: {name}")

    return err(-32601, f"Method not found: {method}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Antigravity Gemini 4 Presets MCP App server")
    parser.add_argument(
        "--plugin-root",
        default=str(Path(__file__).resolve().parent.parent),
        help="Path to the antigravity-agent-presets plugin directory",
    )
    args = parser.parse_args()
    root = Path(args.plugin_root).resolve()
    stdout_lock = threading.Lock()

    def write_response(resp: dict[str, Any]) -> None:
        payload = json.dumps(resp, separators=(",", ":")) + "\n"
        with stdout_lock:
            try:
                sys.stdout.write(payload)
                sys.stdout.flush()
            except BrokenPipeError:
                return

    def dispatch(req: dict[str, Any]) -> None:
        try:
            resp = handle_request(root, req)
        except Exception as exc:
            print(f"[presets-mcp-server] unhandled error: {exc}", file=sys.stderr, flush=True)
            req_id = req.get("id")
            if req_id is None:
                return
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32603, "message": f"Internal error: {exc}"},
            }
        if resp is not None:
            write_response(resp)

    with concurrent.futures.ThreadPoolExecutor(
        max_workers=8, thread_name_prefix="mcp-rpc"
    ) as executor:
        for raw_line in sys.stdin:
            line = raw_line.strip()
            if not line:
                continue
            try:
                req = json.loads(line)
            except json.JSONDecodeError as exc:
                write_response(
                    {
                        "jsonrpc": "2.0",
                        "id": None,
                        "error": {"code": -32700, "message": f"Parse error: {exc}"},
                    }
                )
                continue

            if not isinstance(req, dict):
                continue

            executor.submit(dispatch, req)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
