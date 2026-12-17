"""Give each Dependabot pull request a title and description that say what it updates.

Dependabot's own title for a grouped update is vague ("Bump the "dependencies"
group with 1 update across multiple ecosystems") and its description ends in
instructions about Dependabot itself. The Describe updates workflow runs this on
trusted main code: it reads Dependabot's description, and replaces the title
and description with a table of the packages, their versions, what uses them and
links to their changes, keeping the release notes folded below. A description
it already wrote carries MARKER and is left alone; when Dependabot rewrites its
own, the marker is gone and this describes the new one.
"""
import json
import os
import re
from pathlib import Path
from github import request

MARKER = '<!-- described-update -->'
UPDATE = re.compile(r'^Updates `([^`]+)` from (\S+) to (\S+)$', re.M)
SOURCE = re.compile(r'\[([^\]]+)\]\((https://[^)\s]+)\)')
CHANGES = re.compile(r'href="(https://github\.com/[^"]+)">compare view</a>')
# Dependabot's closing text about itself, which the description drops.
FOOTER = re.compile(r'^(Dependabot will resolve|---$)', re.M)


def size(old, new):
    """Whether a version change is a major, minor or patch release, or '' if unclear."""
    parse = lambda v: [int(part) for part in re.findall(r'\d+', v)[:3]]
    old, new = parse(old), parse(new)
    if len(old) < 3 or len(new) < 3:
        return ''
    for kind, a, b in zip(('major', 'minor', 'patch'), old, new):
        if a != b:
            return kind
    return ''


def use(name, package):
    """What a package is for: CI for an action, else where package.json lists it."""
    if '/' in name and not name.startswith('@'):
        return 'CI'
    if name in package.get('dependencies', {}):
        return 'Site'
    if name in package.get('devDependencies', {}):
        return 'Tooling'
    return 'Indirect'


def names(updates):
    """The packages for a title: all of up to three, else the first two and a count."""
    shown = [u['name'] for u in updates]
    if len(shown) > 3:
        return f'{shown[0]}, {shown[1]} and {len(shown) - 2} more'
    return ' and '.join(filter(None, [', '.join(shown[:-1]), shown[-1]]))


def describe(body, package):
    """The new (title, description) for Dependabot's description, or None to leave it."""
    if MARKER in body:
        return None
    footer = FOOTER.search(body)
    text = body[:footer.start()] if footer else body
    sources = dict(SOURCE.findall(text.split('\n', 1)[0]))
    found = list(UPDATE.finditer(text))
    if not found:
        return None
    updates = []
    for i, match in enumerate(found):
        name, old, new = match.groups()
        notes = text[match.end():found[i + 1].start() if i + 1 < len(found) else len(text)].strip()
        changes = CHANGES.search(notes)
        updates.append({'name': name, 'old': old, 'new': new, 'size': size(old, new),
                        'use': use(name, package), 'source': sources.get(name),
                        'changes': changes and changes.group(1), 'notes': notes})

    single = updates[0] if len(updates) == 1 else None
    title = f'chore(deps): update {names(updates)}' + (f' to {single["new"]}' if single else '')
    major = [u for u in updates if u['size'] == 'major']
    if major:
        summary = (f'Includes a major update ({names(major)}), which can change behaviour: '
                   'read its release notes before merging.')
    else:
        summary = 'Minor and patch releases only.' if len(updates) > 1 else (
            f'A {single["size"] or "version"} update.')
    rows = [f'| {"[%s](%s)" % (u["name"], u["source"]) if u["source"] else u["name"]} '
            f'| {u["old"]} → {u["new"]} | {u["size"].capitalize() or "—"} | {u["use"]} '
            f'| {"[Changes](%s)" % u["changes"] if u["changes"] else ""} |' for u in updates]
    lines = [MARKER, summary, '', '| Package | Version | Type | Used by | |',
             '| --- | --- | --- | --- | --- |', *rows]
    notes = [u for u in updates if u['notes']]
    if notes:
        lines += ['', '### Release notes', '']
        for u in notes:
            lines += [f'<details><summary>{u["name"]} {u["old"]} → {u["new"]}</summary>', '',
                      u['notes'], '', '</details>', '']
    return title, '\n'.join(lines).rstrip() + '\n'


def main():
    event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
    repository = event['repository']['full_name']
    number = event['pull_request']['number']
    current = request(f'repos/{repository}/pulls/{number}')
    package = json.loads(Path('package.json').read_text())
    described = describe(current.get('body') or '', package)
    if described:
        title, body = described
        request(f'repos/{repository}/pulls/{number}', 'PATCH', {'title': title, 'body': body})
        print(f'Described #{number}: {title}')


if __name__ == '__main__':
    main()
