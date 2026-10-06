"""The same workflow checks run locally and in the required CI gate."""
import argparse
import subprocess
from tools import ROOT, ensure


def main():
    """Prepare pinned tools separately from offline workflow validation."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--setup', action='store_true', help='download pinned tools without running checks')
    args = parser.parse_args()
    if args.setup:
        for name in ('actionlint', 'zizmor'):
            ensure(name)
        return
    # GitHub supports queue:max, but actionlint 1.7.12 does not yet know this key.
    # Ignore only this diagnostic; retain all other concurrency/schema checks.
    subprocess.run([ensure('actionlint', install=False), '-shellcheck=', '-pyflakes=', '-ignore',
                    'unexpected key "queue" for "concurrency" section'], cwd=ROOT, check=True)
    subprocess.run([ensure('zizmor', install=False), '--offline', '--no-progress', '--min-severity', 'medium',
                    '--strict-collection', '.github/workflows'], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
