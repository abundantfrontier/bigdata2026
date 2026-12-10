"""Find slide decks that changed in the shared Drive folder.

The site's Apps Script backend lists the folder (?action=materials). This
compares that list with scripts/deck-sync-state.json.

  python3 -I scripts/deck_sync.py check   # print new/changed files as JSON
  python3 -I scripts/deck_sync.py mark    # record the current list as seen

Files inside any folder named "old" are ignored.
"""
import json
import sys
import urllib.request
import re
from pathlib import Path

PRIVATE = re.compile(r"survey|participant|respuesta|encuesta|roster|attendee|registration|inscrip|account information|\.(xlsx?|csv|tsv|ods)$", re.I)

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "scripts" / "deck-sync-state.json"
EVENT = json.loads((ROOT / "src" / "data" / "event.json").read_text(encoding="utf-8"))


def current():
    url = EVENT["appsScriptUrl"] + "?action=materials"
    with urllib.request.urlopen(url, timeout=60) as r:
        data = json.load(r)
    if not data.get("ok"):
        raise SystemExit(f"backend error: {data}")
    files = {}
    for f in data["files"]:
        if "old" in str(f.get("folder", "")).lower().split("/"):
            continue
        if PRIVATE.search(f.get("title") or "") or "sheet" in (f.get("mimeType") or "") or "csv" in (f.get("mimeType") or ""):
            continue  # private data files are never synced to the site
        files[f["id"]] = {k: f.get(k) for k in ("title", "folder", "mimeType", "modifiedTime")}
    return files


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    now = current()
    seen = json.loads(STATE.read_text()) if STATE.exists() else {}
    if cmd == "mark":
        STATE.write_text(json.dumps(now, indent=2, ensure_ascii=False) + "\n")
        print(f"recorded {len(now)} files")
        return
    changes = []
    for fid, f in now.items():
        old = seen.get(fid)
        if old is None:
            changes.append({"id": fid, "change": "new", **f})
        elif old.get("modifiedTime") != f["modifiedTime"] or old.get("title") != f["title"]:
            changes.append({"id": fid, "change": "updated", **f})
    for fid, f in seen.items():
        if fid not in now:
            changes.append({"id": fid, "change": "removed", **f})
    print(json.dumps(changes, indent=2, ensure_ascii=False))


main()
