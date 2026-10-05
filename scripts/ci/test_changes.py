"""Prevent runtime changes and incomplete diffs from skipping site verification."""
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
        for path in ('src/worker.ts', 'public/e/icon.svg', 'package-lock.json', 'astro.config.mjs', 'scripts/docs-deployment.py', '.github/workflows/checks.yml', '.github/workflows/deploy.yml', 'new/input.dat'):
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

    def test_policy_changes_are_rejected_but_site_content_is_allowed(self):
        check_policy(['src/worker.ts', 'docs/deployment.md'])
        with self.assertRaisesRegex(ValueError, 'Check policy change'):
            check_policy(['.github/workflows/checks.yml'])

    def test_selection_errors_fail_closed_before_writing_a_plan(self):
        with tempfile.TemporaryDirectory() as temp:
            output, summary = Path(temp) / 'output', Path(temp) / 'summary'
            with patch.dict(os.environ, GITHUB_EVENT_NAME='pull_request', GITHUB_OUTPUT=str(output), GITHUB_STEP_SUMMARY=str(summary)), \
                    patch('changes.changed_paths', side_effect=ValueError('incomplete')):
                with self.assertRaisesRegex(ValueError, 'incomplete'):
                    main()
            self.assertFalse(output.exists())
