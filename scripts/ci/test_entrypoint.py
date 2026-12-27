"""The entrypoint rejects invalid input and preserves the complete check sequence."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


class EntrypointTests(unittest.TestCase):
    def setUp(self):
        """Isolate dispatch from package tools; record commands instead of running them."""
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        shutil.copy2(ROOT / 'x', self.root / 'x')
        for tool in ('bun', 'bunx', 'git', 'node', 'python3'):
            stub = self.root / tool
            stub.write_text('#!/bin/sh\n'
                            'printf "%s %s\\n" "${0##*/}" "$*" >> "$COMMAND_LOG"\n'
                            '[ "$*" != "${FAIL_COMMAND:-}" ] || exit 17\n')
            stub.chmod(0o755)
        self.log = self.root / 'commands'
        (self.root / '.bun-version').write_text('1.0.0\n')
        # CI is set so the hint about uninstalled hooks, which asks Git, stays out of the log.
        self.env = dict(os.environ, PATH=f'{self.root}:/usr/bin:/bin',
                        COMMAND_LOG=str(self.log), CI='true')

    def run_x(self, *args):
        """Run the copied executable with only the isolated tool environment."""
        return subprocess.run([str(self.root / 'x'), *args], env=self.env,
                              capture_output=True, text=True)

    def test_invalid_arguments_do_not_run_tools(self):
        for args in (('unknown',), ('check', 'extra'), ('',)):
            with self.subTest(args=args):
                result = self.run_x(*args)
                self.assertEqual(result.returncode, 2)
                self.assertIn('Usage:', result.stderr)
                self.assertFalse(self.log.exists())

    def test_setup_installs_dependencies_hooks_and_pinned_workflow_tools(self):
        result = self.run_x('setup')
        self.assertEqual(result.returncode, 0)
        self.assertEqual(self.log.read_text().splitlines(), [
            'bun --version',
            'bun install --frozen-lockfile',
            'git config core.hooksPath .githooks',
            'bunx playwright install chromium-headless-shell',
            'python3 scripts/ci/workflows.py --setup',
        ])

    def test_default_and_explicit_check_preserve_coverage(self):
        expected = ['bun --version', 'bun run format:check', 'bun run workflows', 'bun run test:infra',
                    'bun run lint', 'bun run typecheck', 'bun run test',
                    'bun run build', 'bun run test:worker',
                    'bun run test:browser']
        for args in ((), ('check',)):
            with self.subTest(args=args):
                if self.log.exists():
                    self.log.unlink()
                self.assertEqual(self.run_x(*args).returncode, 0)
                self.assertEqual(self.log.read_text().splitlines(), expected)

    def test_failed_check_stops_before_later_commands(self):
        self.env['FAIL_COMMAND'] = 'run lint'
        self.assertEqual(self.run_x('check').returncode, 17)
        self.assertEqual(self.log.read_text().splitlines(),
                         ['bun --version', 'bun run format:check', 'bun run workflows',
                          'bun run test:infra', 'bun run lint'])


if __name__ == '__main__':
    unittest.main()
