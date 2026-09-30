"""Keep the required check green only when every selected dependency succeeds."""
import json
import os


def verify(needs):
    if set(needs) != {'changes', 'quality', 'site'} or needs['changes']['result'] != 'success':
        raise ValueError('missing or failed selection')
    plan = json.loads(needs['changes']['outputs']['plan'])
    if set(plan) != {'quality', 'build'} or any(type(value) is not bool for value in plan.values()) or plan['quality'] is not True:
        raise ValueError('invalid job plan')
    for name, selected in (('quality', True), ('site', plan['build'])):
        expected = 'success' if selected else 'skipped'
        if needs[name]['result'] != expected:
            raise ValueError(f'{name}: expected {expected}, got {needs[name]["result"]}')


if __name__ == '__main__':
    verify(json.loads(os.environ['NEEDS']))
