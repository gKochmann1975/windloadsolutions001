#!/usr/bin/env python3
"""
check_shared_sync.py — guard against drift between the duplicated "shared" files
that live in BOTH the webapp/ (paid Dash app -> calc.windloadcalc.com) and
backend/ (public API -> api.windloadcalc.com) repos.

Why this exists
---------------
The wind-velocity engine + the C&C Windows/Doors pressure engine are physically
copied into both repos (they deploy as two independent Railway services). If a
fix lands in one copy but not the other, the FREE calculator and the PAID
calculator silently disagree on numbers — exactly the drift the project's
memory warns about. This script is the tripwire: it fails (exit 1) the moment
any shared file differs between the two repos, so a pre-commit hook can block
the commit before drift ships.

Reading the result (IMPORTANT — do not guess the fix by mtime)
--------------------------------------------------------------
The working tree is often on a STALE feature branch, so "which copy is newer by
file modification time" is NOT a reliable source of truth: a local copy can be
newer by mtime yet BEHIND production, and BOTH local copies can be stale at once.
A past session was misled by an mtime "newer=" hint and nearly deployed a stale
copy over a correct one.

So on drift this script grounds each copy against the branch that actually serves
production for its repo (webapp -> origin/feat/flask-migration, backend ->
origin/main) and tells you which local copy matches production and which is behind.
When BOTH production copies already agree, the mismatch is purely stale local
checkouts — update your branch, never copy one stale local over the other.
(The production comparison needs the origin refs to be present locally; it is
best-effort and degrades to a neutral message offline, never an mtime verdict.)

Usage
-----
    python scripts/check_shared_sync.py          # report + exit code
    python scripts/check_shared_sync.py --quiet   # only print on drift

Paths are resolved relative to THIS file, so it works from any working dir.
"""

import hashlib
import subprocess
import sys
from pathlib import Path

# These files are maintained as identical copies in webapp/ and backend/.
# Keep this list in sync with the project's "duplicated velocity engine" note.
# Scope: the wind-velocity data/engine + every C&C / MWFRS pressure engine that
# the FREE (backend) and PAID (webapp) calculators both run, plus their shared
# base/helper modules. If free and paid run the same ASCE math, the file belongs
# here so the two copies can never silently disagree on a number. (The 2026-12-15
# roof-engine drift -- free flat/gable/hip lagging the paid book-verified versions
# -- shipped precisely because the roof engines were NOT on this list.)
# Do NOT add config.py: it is intentionally per-service (URLs vs backend settings).
SHARED_FILES = [
    # wind-velocity data + engine
    "usps_zip_data.py",
    "velocity_finder_core.py",
    "usps_zip_codes.csv",
    "florida_data.py",
    # shared base / helper modules
    "asce7_22_cc_base.py",
    "asce7_22_ground_elevation.py",
    "asce7_22_topographic.py",
    # C&C pressure engines
    "asce7_22_cc_windows_doors.py",
    "asce7_22_cc_roofs_flat.py",
    "asce7_22_cc_roofs_gable.py",
    "asce7_22_cc_roofs_hip.py",
    # MWFRS pressure engine
    "asce7_22_mwfrs_directional.py",
]

ROOT = Path(__file__).resolve().parent.parent
WEBAPP = ROOT / "webapp"
BACKEND = ROOT / "backend"

# The branch that actually serves production for each repo. The working tree is
# usually NOT on this branch, which is the whole point: compare against it.
PROD_REF = {
    "webapp": "origin/feat/flask-migration",   # calc.windloadcalc.com (paid)
    "backend": "origin/main",                  # api.windloadcalc.com (free/API)
}


def _normalize_newlines(data: bytes) -> bytes:
    """Strip every CR so CRLF, lone CR, and the Windows double-CR artifact (CR-CR-LF)
    all collapse to the same plain-LF content. Without this the raw-byte hash flags a
    pure line-ending difference as a content drift: `git checkout <ref> -- <file>` on a
    CRLF blob with core.autocrlf writes CR-CR-LF to the working tree, which looks BEHIND
    prod even though `git diff` (which normalizes) reports the file unchanged. We compare
    logical content, not byte-exact line endings, so that false alarm can't happen."""
    return data.replace(b"\r", b"")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(_normalize_newlines(data)).hexdigest()


def sha256_file(path: Path) -> str:
    with open(path, "rb") as f:
        return sha256_bytes(f.read())


def prod_blob_hash(repo_dir: Path, ref: str, name: str):
    """sha256 of <name> at <ref> in repo_dir, or None if the ref/blob isn't
    available locally (offline, unfetched, or file absent on that branch)."""
    try:
        out = subprocess.run(
            ["git", "-C", str(repo_dir), "show", f"{ref}:{name}"],
            capture_output=True,
        )
        if out.returncode != 0:
            return None
        return sha256_bytes(out.stdout)
    except Exception:
        return None


def classify(name: str, wh: str, bh: str) -> str:
    """Describe a drift against production instead of by mtime."""
    wp = prod_blob_hash(WEBAPP, PROD_REF["webapp"], name)
    bp = prod_blob_hash(BACKEND, PROD_REF["backend"], name)
    if wp is None or bp is None:
        return ("copies differ -- ground against production before copying "
                "(origin/feat/flask-migration for webapp, origin/main for backend); "
                "do NOT pick by mtime")
    w_state = "matches prod" if wh == wp else "BEHIND prod"
    b_state = "matches prod" if bh == bp else "BEHIND prod"
    if wp == bp:
        # Both production branches already agree -> any local mismatch is stale
        # local checkouts, not a shippable drift.
        return (f"PRODUCTION already agrees -- webapp {w_state}, backend {b_state}; "
                f"stale local checkout(s), NOT a real drift. Refresh the behind copy from prod "
                f"(git -C webapp show {PROD_REF['webapp']}:{name} > webapp/{name}, or the backend/origin/main equivalent); "
                f"do NOT copy one stale local over the other")
    # Production copies themselves differ -> a real divergence; name the authority.
    return (f"production copies DIFFER -- webapp {w_state}, backend {b_state}; "
            f"sync both to the intended production version, then redeploy the lagging service")


def main() -> int:
    quiet = "--quiet" in sys.argv
    problems = []
    rows = []

    for name in SHARED_FILES:
        wp = WEBAPP / name
        bp = BACKEND / name
        if not wp.exists() or not bp.exists():
            problems.append(name)
            rows.append((name, "MISSING", f"webapp:{'y' if wp.exists() else 'n'} backend:{'y' if bp.exists() else 'n'}"))
            continue
        wh, bh = sha256_file(wp), sha256_file(bp)
        if wh == bh:
            rows.append((name, "ok", wh[:12]))
        else:
            problems.append(name)
            rows.append((name, "DRIFT", classify(name, wh, bh)))

    if problems:
        print("SHARED-FILE SYNC CHECK: FAIL", file=sys.stderr)
        for name, status, detail in rows:
            if status != "ok":
                print(f"  [{status}] {name}", file=sys.stderr)
                print(f"      {detail}", file=sys.stderr)
        print("", file=sys.stderr)
        print("  webapp/ and backend/ must hold byte-identical copies of these files.", file=sys.stderr)
        print("  Fix direction comes from the per-file note above -- NOT from file mtime.", file=sys.stderr)
        return 1

    if not quiet:
        print("SHARED-FILE SYNC CHECK: OK - webapp/ and backend/ copies match")
        for name, _status, detail in rows:
            print(f"  ok  {name}  ({detail})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
