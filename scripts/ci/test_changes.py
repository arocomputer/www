"""Prevent runtime changes and incomplete diffs from skipping site verification."""
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from changes import changed_paths, check_policy, main, needs_build


class SelectionTests(unittest.TestCase):
    def test_prose_and_policy_skip_only_expensive_build(self):
        self.assertFalse(needs_build(['README.md', 'docs/deployment.md', 'scripts/ci/report.py', '.github/workflows/maintenance-report.yml']))

    def test_runtime_and_unknown_paths_build(self):
        for path in ('src/worker.ts', 'public/e/icon.svg', 'tests/routing/hosts.test.mjs', 'package-lock.json', 'astro.config.mjs', 'scripts/docs-deployment.py', '.github/workflows/checks.yml', '.github/workflows/deploy.yml', 'new/input.dat'):
            with self.subTest(path=path):
                self.assertTrue(needs_build([path]))

    def listing(self, names):
        with patch.dict(os.environ, CANDIDATE_PATH='/candidate', BASE_SHA='base', CANDIDATE_SHA='head'), \
                patch('changes.subprocess.check_output', return_value='\0'.join(names).encode() + b'\0') as run:
            paths = changed_paths()
        self.assertEqual(run.call_args.args[0], [
            'git', '-C', '/candidate', 'diff', '--no-ext-diff', '--no-textconv',
            '--name-only', '--no-renames', '-z', 'base', 'head', '--',
        ])
        return paths

    def test_both_sides_of_renames_are_checked(self):
        paths = self.listing(['docs/worker.md', 'src/worker.ts'])
        self.assertTrue(needs_build(paths))

    def test_tests_and_site_content_are_allowed_but_check_policy_is_protected(self):
        check_policy(['src/worker.ts', 'docs/deployment.md', 'tests/routing/hosts.test.mjs'])
        for path in ('scripts/ci/changes.py', '.github/workflows/checks.yml'):
            with self.subTest(path=path):
                with self.assertRaisesRegex(ValueError, 'Check policy change'):
                    check_policy([path])

    def test_same_repo_trusted_author_may_change_policy_but_forks_fail(self):
        paths = ['x', 'astro.config.mjs', 'scripts/ci/test_entrypoint.py']
        for association in ('OWNER', 'MEMBER', 'COLLABORATOR'):
            with self.subTest(association=association):
                check_policy(paths, 'fix/trusted-policy-prs', True, association)
        for association, same_repository in (
            ('NONE', True),
            ('FIRST_TIME_CONTRIBUTOR', True),
            ('MEMBER', False),
        ):
            with self.subTest(association=association, same_repository=same_repository):
                with self.assertRaisesRegex(ValueError, 'Check policy change'):
                    check_policy(paths, 'fix/trusted-policy-prs', same_repository, association)

    def test_dependency_branch_allows_only_same_repo_manifests(self):
        check_policy(['package.json', 'package-lock.json'], 'chore/dependency-updates', True)
        for paths, head_ref, same_repository in (
            (['package.json', '.github/workflows/checks.yml'], 'chore/dependency-updates', True),
            (['package.json'], 'chore/dependency-updates', False),
            (['package.json'], 'feature/dependencies', True),
        ):
            with self.subTest(paths=paths, head_ref=head_ref, same_repository=same_repository):
                with self.assertRaisesRegex(ValueError, 'Check policy change'):
                    check_policy(paths, head_ref, same_repository)

    def test_dependency_workflow_branch_allows_only_its_workflow(self):
        check_policy(['.github/workflows/deps.yml'], 'fix/dependency-pr-details', True)
        with self.assertRaisesRegex(ValueError, 'Check policy change'):
            check_policy(['.github/workflows/checks.yml'], 'fix/dependency-pr-details', True)

    def test_selection_errors_fail_closed_before_writing_a_plan(self):
        with tempfile.TemporaryDirectory() as temp:
            output, summary = Path(temp) / 'output', Path(temp) / 'summary'
            with patch.dict(os.environ, GITHUB_EVENT_NAME='pull_request', GITHUB_OUTPUT=str(output), GITHUB_STEP_SUMMARY=str(summary)), \
                    patch('changes.changed_paths', side_effect=ValueError('incomplete')):
                with self.assertRaisesRegex(ValueError, 'incomplete'):
                    main()
            self.assertFalse(output.exists())

    def test_main_allows_same_repo_dependency_branch_but_rejects_fork(self):
        for head_repository, should_pass in (
            ('arocomputer/site', True),
            ('contributor/site', False),
        ):
            with self.subTest(head_repository=head_repository), tempfile.TemporaryDirectory() as temp:
                event_path = Path(temp) / 'event.json'
                event_path.write_text(json.dumps({'pull_request': {
                    'head': {'repo': {'full_name': head_repository}},
                    'author_association': 'MEMBER' if should_pass else 'NONE',
                }}))
                output, summary = Path(temp) / 'output', Path(temp) / 'summary'
                env = {
                    'GITHUB_EVENT_NAME': 'pull_request',
                    'GITHUB_EVENT_PATH': str(event_path),
                    'GITHUB_REPOSITORY': 'arocomputer/site',
                    'GITHUB_HEAD_REF': 'chore/dependency-updates',
                    'GITHUB_OUTPUT': str(output),
                    'GITHUB_STEP_SUMMARY': str(summary),
                }
                with patch.dict(os.environ, env), patch('changes.changed_paths', return_value=['package.json']):
                    if should_pass:
                        main()
                        self.assertIn('"build":true', output.read_text())
                    else:
                        with self.assertRaisesRegex(ValueError, 'Check policy change'):
                            main()
                        self.assertFalse(output.exists())
