#!/usr/bin/env python3
"""Turn the Hackathon Deliverables form responses into src/data/project-teams.json.

The sheet is "CRBDS 2026 Survey Responses", tab "Form Responses 2". Read it
with the Google Sheets connector (values for 'Form Responses 2'!A1:AN200)
and save the JSON reply, or just its "values" array, to a file. Then:

    python3 scripts/project_sync.py <values.json>            # show what would change
    python3 scripts/project_sync.py <values.json> --write    # write teams.json

Rows are matched to projects by the "Pitch project" column (the project
title as on the site). The newest row per project wins. Email addresses are
never copied. Logos stay in the form owner's Drive: the script lists the
Drive file ids of new or changed logos and the file name to save each as
(public/projects/<assets>/team-logo-<id>.webp, 512 px, made with
scripts/team_logo.sh), then run again so project-teams.json points at it.

Hand fixes (for example a typo in a question) go in
scripts/project-sync-overrides.json: {"<project id>": {"question": "..."}}.
"""
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = ROOT / 'src/data/projects.json'
TEAMS = ROOT / 'src/data/project-teams.json'
OVERRIDES = ROOT / 'scripts/project-sync-overrides.json'


def clean(s):
    return re.sub(r'\s+', ' ', (s or '')).strip()


def https(url, hosts=None):
    """A safe https link, or '' if it is not one (or not on one of hosts)."""
    url = clean(url)
    if not url:
        return ''
    if not re.match(r'^https?://', url, re.I):
        url = 'https://' + url
    u = urlparse(url)
    host = (u.hostname or '').lower()
    if u.scheme not in ('http', 'https') or not host or ' ' in url:
        return ''
    if hosts and not any(host == h or host.endswith('.' + h) for h in hosts):
        return ''
    return urlunparse(u._replace(scheme='https'))


def profile(value, host):
    """A username or a full profile link -> https://<host>/<username>."""
    v = clean(value).lstrip('@')
    if not v:
        return ''
    if '/' in v:
        link = https(v, [host])
        if not link:
            return ''
        name = urlparse(link).path.strip('/').split('/')[0]
    else:
        name = v
    return f'https://{host}/{name}' if re.fullmatch(r'[A-Za-z0-9._-]+', name or '') else ''


def song_url(value):
    link = https(value)
    if not link:
        return ''
    u = urlparse(link)
    # Drop share-tracking parameters (si, feature, ...), keep the video/track id.
    q = {k: v for k, v in parse_qs(u.query).items() if k in ('v', 't', 'list')}
    if 'v' in q:
        q.pop('list', None)  # a YouTube "mix" playlist; the video itself is enough
    return urlunparse(u._replace(query=urlencode(q, doseq=True)))


def repo_url(value):
    link = https(value, ['github.com'])
    return re.sub(r'\.git$', '', link).rstrip('/')


def drive_id(value):
    m = re.search(r'[?&]id=([\w-]+)', value or '') or re.search(r'/d/([\w-]+)', value or '')
    return m.group(1) if m else ''


def fold(s):
    """Lower case without accents, for comparing names."""
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', clean(s).lower()) if unicodedata.category(c) != 'Mn')


def full_proposers(proposers, members):
    """Swap a pitch-day name ("Alisson") for the member's full name when exactly one member matches."""
    out = []
    for name in proposers:
        words = fold(name).split()
        hits = [m['name'] for m in members if all(w in fold(m['name']).split() for w in words)]
        out.append(hits[0] if len(hits) == 1 and len(hits[0]) > len(name) else name)
    return out


def parse_time(s):
    for fmt in ('%m/%d/%Y %H:%M:%S', '%d/%m/%Y %H:%M:%S'):
        try:
            return datetime.strptime(clean(s), fmt)
        except ValueError:
            pass
    return datetime.min


def team_from_row(row, col, asset_dir):
    get = lambda name: row[col[name]] if name in col and col[name] < len(row) else ''
    members = []
    for n in range(1, 6):
        name = clean(get(f'Member {n}: name'))
        if not name:
            continue
        # Never copy f'Member {n}: email'.
        members.append({k: v for k, v in {
            'name': name,
            'github': profile(get(f'Member {n}: GitHub username'), 'github.com'),
            'huggingface': profile(get(f'Member {n}: Hugging Face username'), 'huggingface.co'),
            'linkedin': https(get(f'Member {n}: LinkedIn profile URL'), ['linkedin.com']).split('?')[0],
        }.items() if v})
    logo_id = drive_id(get('Team logo'))
    # One file per upload, so a new logo never reuses an old file name.
    logo_name = f'team-logo-{logo_id[:10]}.webp' if logo_id else ''
    team = {
        'teamName': clean(get('Team name')),
        'song': {k: v for k, v in {'title': clean(get('Team theme song name')), 'url': song_url(get('Team theme song URL'))}.items() if v},
        'question': clean(get('Project question')),
        'repo': repo_url(get('Project GitHub repository URL')),
        'model': https(get('Project Hugging Face model URL'), ['huggingface.co']).rstrip('/'),
        'members': members,
        'logoDriveId': logo_id,
        # Only point at the logo once the file is saved for this upload.
        'logo': logo_name if logo_name and (asset_dir / logo_name).exists() else '',
        'submittedAt': clean(get('Timestamp')),
    }
    return {k: v for k, v in team.items() if v not in ('', {}, [])}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    raw = json.loads(Path(args[0]).read_text())
    values = raw.get('values', raw) if isinstance(raw, dict) else raw
    header, rows = values[0], values[1:]
    col = {clean(h): i for i, h in enumerate(header)}
    if 'Pitch project' not in col:
        sys.exit('No "Pitch project" column in the sheet.')

    projects = json.loads(PROJECTS.read_text())['projects']
    by_title = {clean(p['title']).lower(): p for p in projects}
    overrides = json.loads(OVERRIDES.read_text()) if OVERRIDES.exists() else {}
    old_all = json.loads(TEAMS.read_text()) if TEAMS.exists() else {}

    latest, unmatched = {}, []
    for row in rows:
        title = clean(row[col['Pitch project']] if col['Pitch project'] < len(row) else '')
        p = by_title.get(title.lower())
        if not p:
            if any(clean(c) for c in row):
                unmatched.append((clean(row[0]), title or '(no project chosen)', clean(row[col['Team name']]) if 'Team name' in col and col['Team name'] < len(row) else ''))
            continue
        if p['id'] not in latest or parse_time(row[0]) >= parse_time(latest[p['id']][0]):
            latest[p['id']] = row

    teams, need_logo = {}, []
    for p in projects:
        if p['id'] not in latest:
            continue
        t = team_from_row(latest[p['id']], col, ROOT / 'public/projects' / p['assets'])
        full = full_proposers(p['proposers'], t.get('members', []))
        if full != p['proposers']:
            t['proposers'] = full
        t.update(overrides.get(p['id'], {}))
        if t.get('logoDriveId') and not t.get('logo'):
            need_logo.append((p['id'], p['assets'], t['logoDriveId'], f"team-logo-{t['logoDriveId'][:10]}.webp"))
        teams[p['id']] = t

    for pid in sorted(set(teams) | set(old_all)):
        a, b = old_all.get(pid), teams.get(pid)
        if a == b:
            continue
        if not a:
            print(f'+ {pid}: new team "{b.get("teamName", "")}" ({len(b.get("members", []))} members)')
        elif not b:
            print(f'- {pid}: no longer in the sheet (kept out)')
        else:
            changed = [k for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]
            print(f'~ {pid}: {", ".join(changed)} changed')
    for ts, title, team in unmatched:
        print(f'! row {ts} (team "{team}"): pitch project "{title}" does not match a project title')
    for pid, assets, fid, name in need_logo:
        print(f'logo needed: {pid} -> public/projects/{assets}/{name} (Drive file {fid})')

    if '--write' in sys.argv:
        TEAMS.write_text(json.dumps(teams, indent=2, ensure_ascii=False) + '\n')
        print(f'wrote {TEAMS.relative_to(ROOT)} ({len(teams)} teams)')


if __name__ == '__main__':
    main()
