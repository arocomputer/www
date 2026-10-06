#!/bin/sh
# Shared local/CI validation; checks never format source or install dependencies.
set -eu
cd "$(dirname "$0")"

# Describe the finite command contract, including separately prepared inputs.
usage() {
    cat <<'EOF'
Usage: ./x [check|format|lint|typecheck|test|docs-links|build|worker|workflows|infra|help]
Defaults to check: formatting, workflow policy, infrastructure tests, lint,
types, behavior tests, main documentation links, build, and local Worker routes.
All commands reject extra arguments. Run npm ci separately. Prepare workflow
tools with python3 scripts/ci/workflows.py --setup. Typecheck/build require
E_DOCS_PATH pointing to an existing e checkout (no remote docs download).
Checks write generated build/type files, but never rewrite maintained source.
Dependency audit is separate: npm audit --audit-level=high (network required).
EOF
}

[ "$#" -le 1 ] || { usage >&2; exit 2; }
action=${1-check}
case "$action" in
    check)
        ./x format
        ./x workflows
        ./x infra
        ./x lint
        ./x typecheck
        ./x test
        ./x docs-links
        ./x build
        ./x worker
        ;;
    format) npm run format:check ;;
    lint) npm run lint ;;
    typecheck|build)
        [ -n "${E_DOCS_PATH:-}" ] && [ -d "$E_DOCS_PATH" ] || {
            echo "Set E_DOCS_PATH to an existing e checkout before ./x $action." >&2
            exit 2
        }
        npm run "$action"
        ;;
    test) npm test ;;
    docs-links) E_DOCS_REF=main node --experimental-strip-types --test tests/e/docs.test.mjs ;;
    worker) npm run test:worker ;;
    workflows) npm run workflows ;;
    infra) npm run test:infra ;;
    help|-h|--help) usage ;;
    *) usage >&2; exit 2 ;;
esac
