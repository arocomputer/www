"""Selected checks cannot silently skip or cancel behind the required gate."""
import copy
import json
import unittest
from ready import verify


def results(build):
    return {'changes': {'result': 'success', 'outputs': {'plan': json.dumps({'quality': True, 'build': build})}},
            'quality': {'result': 'success'}, 'site': {'result': 'success' if build else 'skipped'}}


class GateTests(unittest.TestCase):
    def test_explicit_success_or_unselected_skip(self):
        verify(results(True))
        verify(results(False))

    def test_every_selected_failure_is_rejected(self):
        for name in ('changes', 'quality', 'site'):
            for state in ('skipped', 'cancelled', 'failure'):
                needs = results(True)
                needs[name]['result'] = state
                with self.subTest(name=name, state=state), self.assertRaises(ValueError):
                    verify(needs)

    def test_malformed_selection_and_notFound_jobs_are_rejected(self):
        for build in ('false', None, 0):
            with self.subTest(build=build), self.assertRaises(ValueError):
                verify(results(build))
        for name in results(True):
            needs = copy.deepcopy(results(True))
            del needs[name]
            with self.assertRaises(ValueError):
                verify(needs)

    def test_unselected_failure_is_not_a_successful_skip(self):
        needs = results(False)
        needs['site']['result'] = 'failure'
        with self.assertRaises(ValueError):
            verify(needs)
