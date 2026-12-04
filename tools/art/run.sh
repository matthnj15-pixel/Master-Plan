#!/usr/bin/env bash
set -eu
art_dir=${MASTER_PLAN_ART_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/master-plan-art}
if [ ! -f "$art_dir/server-path" ]; then
    echo "Run tools/art/install.sh first." >&2
    exit 1
fi
server=$(cat "$art_dir/server-path")
mode=${1:-}
if [ "$#" -gt 0 ]; then shift; fi
export BLENDER_MCP_DISABLE_TELEMETRY=1 BLENDER_MCP_SAFE_MODE=1
export BLENDERMCP_NO_UPDATE_CHECK=1 BLENDER_HOST=127.0.0.1
export BLENDERMCP_ADDONS_DIR="$art_dir/scripts/addons"
case "$mode" in
    blender) BLENDER_USER_SCRIPTS="$art_dir/scripts" exec blender --addons blender_mcp "$@" ;;
    mcp) exec "$server" "$@" ;;
    codex)
        # Scope the server registration to this CLI session on managed hosts.
        launcher=$(python3 -c 'import json, sys; print(json.dumps(sys.argv[1], ensure_ascii=False))' "$art_dir/run.sh")
        data_path=$(python3 -c 'import json, sys; print(json.dumps(sys.argv[1], ensure_ascii=False))' "$art_dir")
        exec codex -c "mcp_servers.master-plan-blender.command=$launcher" \
            -c 'mcp_servers.master-plan-blender.args=["mcp"]' \
            -c "mcp_servers.master-plan-blender.env.MASTER_PLAN_ART_DIR=$data_path" "$@"
        ;;
    *) echo "Usage: tools/art/run.sh {blender|mcp|codex} [arguments...]" >&2; exit 2 ;;
esac
