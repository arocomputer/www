"""Select expensive site checks conservatively from both sides of a PR diff."""
import json
import os
from pathlib import Path
import subprocess


POLICY_WORKFLOWS = {'security.yml', 'maintenance-report.yml'}


def needs_build(paths):
    for path in paths:
        if path.startswith('docs/') or path in {'README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE'}:
            continue
        if path.startswith('scripts/ci/'):
            continue  # Quality always runs these tools and their regression tests.
        if path in {'.github/CODEOWNERS', '.github/dependabot.yml', '.github/infra-tools.json', '.github/pull_request_template.md'}:
            continue
        if path.startswith('.github/workflows/') and Path(path).name in POLICY_WORKFLOWS:
            continue
        return True  # Runtime, build tooling, lockfiles, and unknown inputs.
    return False


def changed_paths():
    event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
    pr = event['pull_request']
    command = ['gh', 'api', f'repos/{os.environ["GITHUB_REPOSITORY"]}/pulls/{pr["number"]}/files', '--paginate', '--slurp']
    pages = json.loads(subprocess.check_output(command, text=True))
    files = [entry for page in pages for entry in page]
    if len(files) >= 3000 or len(files) != pr['changed_files']:
        raise ValueError('incomplete GitHub changed-file listing')
    paths = []
    for entry in files:
        paths.append(entry['filename'])
        if entry.get('previous_filename'):
            paths.append(entry['previous_filename'])
    return paths


def main():
    build = True
    if os.environ['GITHUB_EVENT_NAME'] == 'pull_request':
        try:
            build = needs_build(changed_paths())
        except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
            print('Cannot verify the diff; selecting all checks.')
    plan = {'quality': True, 'build': build}
    with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
        output.write('plan=' + json.dumps(plan, separators=(',', ':')) + '\n')
    with Path(os.environ['GITHUB_STEP_SUMMARY']).open('a') as summary:
        summary.write(f'Quality: selected. Site build/routes: {"selected" if build else "skipped (repository prose or policy only)"}.\n')


if __name__ == '__main__':
    main()
