#!/bin/sh
# Shared local/CI validation; checks never format source or install dependencies.
set -eu
cd "$(dirname "$0")"

usage() {
    cat <<'EOF'
Usage: ./x [setup|check|format|lint|typecheck|test|build|worker|browser|workflows|infra|help]
Defaults to check: formatting, workflow policy, infrastructure tests, lint,
types, API and email tests, a dry-run Worker bundle, Worker contract tests, and
browser tests of the built site.
All commands reject extra arguments. Run ./x setup once per checkout to install
dependencies, the Git hooks in .githooks, the browser
tests' Chromium and checksum-pinned workflow tools.
Checks write generated build/type files, but never rewrite maintained source.
Dependency audit is separate: bun audit --audit-level=high (network required).
EOF
}

[ "$#" -le 1 ] || { usage >&2; exit 2; }
action=${1-check}
case "$action" in
    setup)
        bun install --frozen-lockfile
        git config core.hooksPath .githooks
        bunx playwright install chromium-headless-shell
        python3 scripts/ci/workflows.py --setup
        ;;
    check)
        ./x format
        ./x workflows
        ./x infra
        ./x lint
        ./x typecheck
        ./x test
        ./x build
        ./x worker
        ./x browser
        ;;
    format) bun run format:check ;;
    lint) bun run lint ;;
    typecheck|build)
        bun run "$action"
        ;;
    test) bun run test ;;
    worker) bun run test:worker ;;
    browser) bun run test:browser ;;
    workflows) bun run workflows ;;
    infra) bun run test:infra ;;
    help|-h|--help) usage ;;
    *) usage >&2; exit 2 ;;
esac
