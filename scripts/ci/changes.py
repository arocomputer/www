"""Select checks from trusted base code and reject changes to their execution policy."""
import json
import os
import re
from pathlib import Path
import subprocess


POLICY_WORKFLOWS = {'security.yml', 'report.yml', 'updates.yml', 'labels.yml', 'triage.yml'}


def needs_build(paths):
    for path in paths:
        if path in {'README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE'}:
            continue
        if path.startswith('scripts/ci/'):
            continue
        if path.startswith('.opencode/'):
            continue
        if path in {'.github/CODEOWNERS', '.github/dependabot.yml', '.github/tools.json', '.github/pull_request_template.md', '.github/labels.json'}:
            continue
        if path.startswith('.github/workflows/') and Path(path).name in POLICY_WORKFLOWS:
            continue
        return True
    return False


TRUSTED_ASSOCIATIONS = {'OWNER', 'MEMBER', 'COLLABORATOR'}
PRODUCT_DIRS = ('app/', 'components/', 'utils/', 'api/', 'public/', 'tests/')
PRODUCT_FILES = {'worker.ts', 'env.d.ts'}


def check_policy(paths, head_ref='', same_repository=False, author_association='NONE', author_login=''):
    """Allow product, prose, and test changes; keep CI policy protected.

    Product code is the site and API folders at the root (`app/`, `components/`,
    `utils/`, `api/`, `public/`, `tests/`), `worker.ts` and `env.d.ts`.

    Policy paths fail closed for forks and outside contributions. Same-repo
    pull requests from trusted authors (repository owner, organization member,
    or invited collaborator per GitHub's author_association) may change policy
    files: those authors can already push to main, so the pull request gate
    adds no protection there. Dependabot's native multi-ecosystem groups may
    update only package manifests and direct workflow YAML files. The author
    login must come from GitHub's PR payload, never a branch or commit identity.
    """
    changed = set(paths)
    if (same_repository and author_login == 'dependabot[bot]'
            and re.fullmatch(r'dependabot/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*', head_ref)
            and changed and all(
                path in {'package.json', 'bun.lock'}
                or re.fullmatch(r'\.github/workflows/[^/\\]+\.ya?ml', path)
                for path in changed
            )):
        return

    prose = {'README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE'}
    disallowed = [
        path for path in paths
        if path not in prose and path not in PRODUCT_FILES and not path.startswith(PRODUCT_DIRS)
    ]
    if not disallowed:
        return
    if same_repository and author_association in TRUSTED_ASSOCIATIONS:
        return
    raise ValueError(f'Check policy change requires trusted maintenance: {disallowed[0]}')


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
        pull_request = event.get('pull_request', {})
        head = pull_request.get('head', {})
        head_repository = (head.get('repo') or {}).get('full_name', '')
        same_repository = head_repository.lower() == os.environ['GITHUB_REPOSITORY'].lower()
        association = pull_request.get('author_association', 'NONE')
        author_login = (pull_request.get('user') or {}).get('login', '')
        check_policy(paths, os.environ.get('GITHUB_HEAD_REF', ''), same_repository, association, author_login)
        build = needs_build(paths)
    plan = {'quality': True, 'build': build}
    with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
        output.write('plan=' + json.dumps(plan, separators=(',', ':')) + '\n')
    with Path(os.environ['GITHUB_STEP_SUMMARY']).open('a') as summary:
        summary.write(f'Quality: selected. Site build/routes: {"selected" if build else "skipped (repository prose or policy only)"}.\n')


if __name__ == '__main__':
    main()
