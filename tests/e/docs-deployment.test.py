"""Deployment decisions never run PR code or mark failed uploads current."""
import importlib.util
import os
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('deployment', Path(__file__).resolve().parents[2] / 'scripts/docs-deployment.py')
deployment = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deployment)
A, B, C = 'a'*40, 'b'*40, 'c'*40


class DeploymentTests(unittest.TestCase):
    def test_final_source_check_rejects_a_newer_main(self):
        with patch.object(deployment, 'api', return_value={'sha': A}):
            self.assertTrue(deployment.is_current(A))
            self.assertFalse(deployment.is_current(B))

    def test_api_uses_current_repository_identity(self):
        with patch.dict(os.environ, GITHUB_REPOSITORY='owner/renamed-site'):
            renamed = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(renamed)
        with patch.object(renamed.subprocess, 'check_output', return_value='{}') as command:
            renamed.api('commits/main')
        self.assertIn('repos/owner/renamed-site/commits/main', command.call_args.args[0])

    def test_schedule_is_quiet_until_guides_change(self):
        with patch.object(deployment, 'previous', return_value={'web_sha': A, 'docs_tree': C}):
            self.assertFalse(deployment.plan('schedule', A, A, B, C)['deploy'])
            self.assertTrue(deployment.plan('schedule', A, A, B, B)['deploy'])

    def test_delayed_old_web_runs_cannot_replace_current_site(self):
        with patch.object(deployment, 'previous') as read:
            self.assertFalse(deployment.plan('push', A, B, B, C)['deploy'])
        read.assert_not_called()

    def test_incomplete_and_other_creator_records_do_not_suppress_retry(self):
        records = [{'id': 1, 'creator': {'login': 'other'}, 'payload': {'docs_tree': C}},
                   {'id': 2, 'creator': {'login': 'github-actions[bot]'}, 'payload': {'docs_tree': C}}]
        with patch.object(deployment, 'api', side_effect=[records, [{'state': 'failure'}]]):
            self.assertEqual(deployment.previous(), {})

    def test_record_uses_exact_sources_and_success_after_creation(self):
        with patch.object(deployment, 'api', side_effect=[{'id': 7}, {}]) as api:
            deployment.record({'web_sha': A, 'docs_sha': B, 'docs_tree': C}, 'https://github.com/arocomputer/web/actions/runs/1')
        self.assertEqual(api.call_args_list[0].args[2]['ref'], A)
        self.assertEqual(api.call_args_list[0].args[2]['payload']['docs_sha'], B)
        self.assertEqual(api.call_args_list[1].args[2]['state'], 'success')

    def test_invalid_source_is_rejected_before_api_writes(self):
        with patch.object(deployment, 'api') as api, self.assertRaises(ValueError):
            deployment.record({'web_sha': 'main', 'docs_sha': B, 'docs_tree': C}, 'url')
        api.assert_not_called()


if __name__ == '__main__':
    unittest.main()
