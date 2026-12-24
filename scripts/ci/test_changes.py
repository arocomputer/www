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
        self.assertFalse(needs_build(['README.md', 'SECURITY.md', 'scripts/ci/ready.py', '.opencode/skills/check/SKILL.md',
                                      '.opencode/skills.json', '.github/workflows/report.yml',
                                      '.github/workflows/triage.yml', '.github/labels.json']))

    def test_runtime_and_unknown_paths_build(self):
        for path in ('worker.ts', 'public/icon.svg', 'tests/routing/hosts.test.mjs', 'bun.lock', 'astro.config.mjs', 'scripts/preview.mjs', '.github/workflows/ci.yml', '.github/workflows/deploy.yml', 'new/input.dat'):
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
        paths = self.listing(['README.md', 'worker.ts'])
        self.assertTrue(needs_build(paths))

    def test_tests_and_site_content_are_allowed_but_check_policy_is_protected(self):
        check_policy(['worker.ts', 'app/page.tsx', 'components/Page.tsx', 'utils/site.ts', 'api/hosts.ts', 'SECURITY.md', 'tests/routing/hosts.test.mjs'])
        for path in ('scripts/ci/changes.py', '.github/workflows/ci.yml', 'wrangler.jsonc', 'next.config.ts', 'package.json', 'application/x.ts'):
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

    def test_dependabot_group_allows_npm_and_direct_workflow_yaml(self):
        for branch in ('dependabot/multi-ecosystem/dependencies-abc123',
                       'dependabot/dependencies-abc123'):
            check_policy([
                'package.json', 'bun.lock',
                '.github/workflows/ci.yml', '.github/workflows/deploy.yaml',
            ], branch, True, author_login='dependabot[bot]')

    def test_dependabot_exception_rejects_other_branches(self):
        for head_ref in (
            'chore/dependency-updates', 'chore/dependency-updates-123-1',
            'feature/dependencies', 'dependabot/', 'dependabot/multi-ecosystem/',
            'feature/dependabot/multi-ecosystem/dependencies-abc123',
        ):
            with self.subTest(head_ref=head_ref):
                with self.assertRaisesRegex(ValueError, 'Check policy change'):
                    check_policy(['package.json'], head_ref, True, author_login='dependabot[bot]')

    def test_dependabot_group_rejects_foreign_and_indirect_workflow_paths(self):
        for path in (
            'scripts/ci/ready.py', 'worker.ts', '.github/dependabot.yml',
            'nested/package.json', 'nested/bun.lock',
            '.github/workflows/nested/ci.yml', '.github/workflows/../ci.yml',
            '.github/workflows//ci.yml', '.github/workflows/.yml',
            '.github/workflows/ci.yml/extra', '.github/workflows/ci.yml.bak',
            '.github/workflows/checks.json', '.github/workflows\\ci.yml',
        ):
            with self.subTest(path=path):
                with self.assertRaisesRegex(ValueError, 'Check policy change'):
                    check_policy(['package.json', path], 'dependabot/multi-ecosystem/dependencies-abc123',
                                 True, author_login='dependabot[bot]')

    def test_selection_errors_fail_closed_before_writing_a_plan(self):
        with tempfile.TemporaryDirectory() as temp:
            output, summary = Path(temp) / 'output', Path(temp) / 'summary'
            with patch.dict(os.environ, GITHUB_EVENT_NAME='pull_request', GITHUB_OUTPUT=str(output), GITHUB_STEP_SUMMARY=str(summary)), \
                    patch('changes.changed_paths', side_effect=ValueError('incomplete')):
                with self.assertRaisesRegex(ValueError, 'incomplete'):
                    main()
            self.assertFalse(output.exists())

    def test_main_requires_dependabot_pr_author_and_same_repository(self):
        for head_repository, author_login, should_pass in (
            ('arocomputer/www', 'dependabot[bot]', True),
            ('contributor/site', 'dependabot[bot]', False),
            ('', 'dependabot[bot]', False),
            ('arocomputer/www', 'contributor', False),
            ('arocomputer/www', 'dependabot', False),
            ('arocomputer/www', '', False),
        ):
            with self.subTest(head_repository=head_repository, author_login=author_login), tempfile.TemporaryDirectory() as temp:
                event_path = Path(temp) / 'event.json'
                event_path.write_text(json.dumps({
                    'sender': {'login': 'dependabot[bot]'},
                    'pull_request': {
                        'head': {'repo': {'full_name': head_repository}},
                        'user': {'login': author_login} if author_login else None,
                        'author_association': 'NONE',
                    },
                }))
                output, summary = Path(temp) / 'output', Path(temp) / 'summary'
                env = {
                    'GITHUB_EVENT_NAME': 'pull_request',
                    'GITHUB_EVENT_PATH': str(event_path),
                    'GITHUB_REPOSITORY': 'arocomputer/www',
                    'GITHUB_HEAD_REF': 'dependabot/multi-ecosystem/dependencies-abc123',
                    'GITHUB_OUTPUT': str(output),
                    'GITHUB_STEP_SUMMARY': str(summary),
                }
                paths = ['package.json', 'bun.lock', '.github/workflows/ci.yml']
                with patch.dict(os.environ, env), patch('changes.changed_paths', return_value=paths):
                    if should_pass:
                        main()
                        self.assertIn('"build":true', output.read_text())
                    else:
                        with self.assertRaisesRegex(ValueError, 'Check policy change'):
                            main()
                        self.assertFalse(output.exists())
