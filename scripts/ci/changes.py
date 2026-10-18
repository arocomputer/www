"""Select checks from trusted base code and reject changes to their execution policy."""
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
        if path in {'.github/CODEOWNERS', '.github/workflows/deps.yml', '.github/infra-tools.json', '.github/pull_request_template.md'}:
            continue
        if path.startswith('.github/workflows/') and Path(path).name in POLICY_WORKFLOWS:
            continue
        return True  # Runtime, build tooling, lockfiles, and unknown inputs.
    return False


def check_policy(paths, head_ref='', same_repository=False):
    """Allow product, documentation, and test changes; keep CI policy protected."""
    changed = set(paths)
    if same_repository and head_ref == 'chore/dependency-updates' and changed and changed <= {
        'package.json', 'package-lock.json',
    }:
        return
    if same_repository and head_ref == 'fix/dependency-pr-details' and changed == {
        '.github/workflows/deps.yml',
    }:
        return

    prose = {'README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE'}
    for path in paths:
        if path in prose or path.startswith(('src/', 'public/', 'docs/', 'tests/')):
            continue
        raise ValueError(f'Check policy change requires trusted maintenance: {path}')


def changed_paths():
    """Read both sides of renames from the exact event commits, never a moving PR API."""
    candidate = os.environ['CANDIDATE_PATH']
    base = os.environ['BASE_SHA']
    head = os.environ['CANDIDATE_SHA']
    command = ['git', '-C', candidate, 'diff', '--no-ext-diff', '--no-textconv',
               '--name-only', '--no-renames', '-z', base, head, '--']
    return subprocess.check_output(command).decode('utf-8').split('\0')[:-1]


def main():
    build = True
    if os.environ['GITHUB_EVENT_NAME'] == 'pull_request':
        # Missing commits or an unreadable diff fail closed before candidate
        # tooling runs. Full history avoids GitHub's truncated file-list API.
        paths = changed_paths()
        event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())
        head = event.get('pull_request', {}).get('head', {})
        head_repository = (head.get('repo') or {}).get('full_name', '')
        same_repository = head_repository.lower() == os.environ['GITHUB_REPOSITORY'].lower()
        check_policy(paths, os.environ.get('GITHUB_HEAD_REF', ''), same_repository)
        build = needs_build(paths)
    plan = {'quality': True, 'build': build}
    with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
        output.write('plan=' + json.dumps(plan, separators=(',', ':')) + '\n')
    with Path(os.environ['GITHUB_STEP_SUMMARY']).open('a') as summary:
        summary.write(f'Quality: selected. Site build/routes: {"selected" if build else "skipped (repository prose or policy only)"}.\n')


if __name__ == '__main__':
    main()
