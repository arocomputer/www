"""Prevent runtime changes and incomplete diffs from skipping site verification."""
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from changes import changed_paths, main, needs_build


class SelectionTests(unittest.TestCase):
    def test_prose_and_policy_skip_only_expensive_build(self):
        self.assertFalse(needs_build(['README.md', 'docs/deployment.md', 'scripts/ci/report.py', '.github/workflows/maintenance-report.yml']))

    def test_runtime_and_unknown_paths_build(self):
        for path in ('src/worker.ts', 'public/e/icon.svg', 'package-lock.json', 'astro.config.mjs', 'scripts/docs-deployment.py', '.github/workflows/checks.yml', '.github/workflows/deploy.yml', 'new/input.dat'):
            with self.subTest(path=path):
                self.assertTrue(needs_build([path]))

    def listing(self, entries, count):
        with tempfile.TemporaryDirectory() as temp:
            event = Path(temp) / 'event.json'
            event.write_text(json.dumps({'pull_request': {'number': 1, 'changed_files': count}}))
            with patch.dict(os.environ, GITHUB_EVENT_PATH=str(event), GITHUB_REPOSITORY='owner/site'), patch('changes.subprocess.check_output', return_value=json.dumps([entries])):
                return changed_paths()

    def test_both_sides_of_renames_are_checked(self):
        paths = self.listing([{'filename': 'docs/worker.md', 'previous_filename': 'src/worker.ts'}], 1)
        self.assertTrue(needs_build(paths))

    def test_incomplete_or_truncated_lists_are_rejected(self):
        with self.assertRaises(ValueError):
            self.listing([{'filename': 'README.md'}], 2)
        with self.assertRaises(ValueError):
            self.listing([{'filename': 'README.md'}] * 3000, 3000)

    def test_selection_errors_select_every_check(self):
        with tempfile.TemporaryDirectory() as temp:
            output, summary = Path(temp) / 'output', Path(temp) / 'summary'
            with patch.dict(os.environ, GITHUB_EVENT_NAME='pull_request', GITHUB_OUTPUT=str(output), GITHUB_STEP_SUMMARY=str(summary)), patch('changes.changed_paths', side_effect=ValueError('incomplete')):
                main()
            self.assertEqual(json.loads(output.read_text().split('=', 1)[1]), {'quality': True, 'build': True})
