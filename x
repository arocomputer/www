#!/bin/sh
# Shared local/CI validation; checks never format source or install dependencies.
set -eu
cd "$(dirname "$0")"

# Describe the finite command contract, including separately prepared inputs.
usage() {
    cat <<'EOF'
Usage: ./x [setup|check|format|lint|typecheck|test|build|worker|workflows|infra|help]
Defaults to check: formatting, workflow policy, infrastructure tests, lint,
types, API and email tests, a dry-run Worker bundle, and Worker contract tests.
All commands reject extra arguments. Run ./x setup once per checkout to install
dependencies and prepare checksum-pinned workflow tools.
Checks write generated build/type files, but never rewrite maintained source.
Dependency audit is separate: npm audit --audit-level=high (network required).
EOF
}

[ "$#" -le 1 ] || { usage >&2; exit 2; }
action=${1-check}
case "$action" in
    setup)
        npm ci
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
        ;;
    format) npm run format:check ;;
    lint) npm run lint ;;
    typecheck|build)
        npm run "$action"
        ;;
    test) npm test ;;
    worker) npm run test:worker ;;
    workflows) npm run workflows ;;
    infra) npm run test:infra ;;
    help|-h|--help) usage ;;
    *) usage >&2; exit 2 ;;
esac
