"""Refresh merged e guides using trusted main code and record successful source identity."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

REPOSITORY = os.environ.get('GITHUB_REPOSITORY', 'arocomputer/site')
ENVIRONMENT = 'docs-source'


def api(path, method='GET', body=None):
    command = ['gh', 'api', f'repos/{REPOSITORY}/{path}', '--method', method]
    if body is not None:
        command += ['--input', '-']
    result = subprocess.check_output(command, input=json.dumps(body) if body is not None else None, text=True)
    return json.loads(result)


def sha(value):
    if not isinstance(value, str) or not re.fullmatch('[0-9a-f]{40}', value):
        raise ValueError('expected a full source commit/tree SHA')
    return value


def previous():
    # Failed/incomplete records never suppress a retry. Bound the query; no record means deploy.
    for deployment in api(f'deployments?environment={ENVIRONMENT}&per_page=30'):
        if deployment.get('creator', {}).get('login') != 'github-actions[bot]':
            continue
        statuses = api(f"deployments/{deployment['id']}/statuses?per_page=1")
        if statuses and statuses[0]['state'] == 'success':
            return deployment.get('payload') or {}
    return {}


def plan(event, workflow_sha, current_main, docs_sha, docs_tree):
    values = {'web_sha': sha(workflow_sha), 'docs_sha': sha(docs_sha), 'docs_tree': sha(docs_tree)}
    if values['web_sha'] != sha(current_main):
        return values | {'deploy': False}  # Do not let a delayed run replace newer site code.
    old = previous() if event == 'schedule' else {}
    changed = old.get('docs_tree') != values['docs_tree'] or old.get('web_sha') != values['web_sha']
    return values | {'deploy': event != 'schedule' or changed}


def is_current(web_sha):
    return sha(web_sha) == sha(api('commits/main')['sha'])


def record(values, run_url):
    data = {key: sha(values[key]) for key in ('web_sha', 'docs_sha', 'docs_tree')}
    deployment = api('deployments', 'POST', {'ref': data['web_sha'], 'environment': ENVIRONMENT,
        'auto_merge': False, 'required_contexts': [], 'production_environment': False,
        'description': 'Published e documentation source', 'payload': data})
    api(f"deployments/{deployment['id']}/statuses", 'POST', {'state': 'success',
        'log_url': run_url, 'environment_url': 'https://e.aro.computer/docs', 'auto_inactive': True})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('plan', 'current', 'record'))
    args = parser.parse_args()
    if args.action == 'plan':
        def git(ref):
            return subprocess.check_output(['git', '-C', '.e-docs-source', 'rev-parse', ref], text=True).strip()
        result = plan(os.environ['GITHUB_EVENT_NAME'], os.environ['GITHUB_SHA'],
                      api('commits/main')['sha'], git('HEAD'), git('HEAD:docs/guides'))
        with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
            for key, value in result.items():
                output.write(f'{key}={str(value).lower() if isinstance(value, bool) else value}\n')
    elif args.action == 'current':
        current = is_current(os.environ['WEB_SHA'])
        with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
            output.write(f'current={str(current).lower()}\n')
    else:
        record({key: os.environ[key.upper()] for key in ('web_sha', 'docs_sha', 'docs_tree')},
               f"{os.environ['GITHUB_SERVER_URL']}/{REPOSITORY}/actions/runs/{os.environ['GITHUB_RUN_ID']}")


if __name__ == '__main__':
    main()
