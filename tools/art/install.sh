#!/usr/bin/env bash
# Install workstation tools separately from the game's npm and offline bundle.
set -eu
art_dir=${MASTER_PLAN_ART_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/master-plan-art}
skills_dir=${MASTER_PLAN_SKILLS_DIR:-$HOME/.agents/skills}
mkdir -p "$art_dir" "$skills_dir"
art_dir=$(cd "$art_dir" && pwd)
checkout() {
    local repo=$1 revision=$2 target="$art_dir/$2"
    if [ ! -e "$target" ]; then
        local stage
        stage=$(mktemp -d "$art_dir/fetch.XXXXXX")
        git -C "$stage" init -q
        git -C "$stage" fetch -q --depth=1 "https://github.com/$repo.git" "$revision"
        git -C "$stage" checkout -q --detach FETCH_HEAD
        # rename() never nests the checkout inside a concurrent install.
        python3 - "$stage" "$target" <<'PYTHON'
import errno
import os
import shutil
import sys

stage, target = sys.argv[1:]
try:
    os.rename(stage, target)
except OSError as error:
    if error.errno not in (errno.EEXIST, errno.ENOTEMPTY):
        raise
    shutil.rmtree(stage)
PYTHON
    fi
    test "$(git -C "$target" rev-parse HEAD)" = "$revision"
    git -C "$target" diff --quiet HEAD
}
link_skill() {
    local source=$1 target="$skills_dir/${1##*/}"
    test -f "$source/SKILL.md"
    python3 - "$source" "$target" <<'PYTHON'
import os
import sys

source, target = sys.argv[1:]
try:
    os.symlink(source, target)
except FileExistsError:
    if not os.path.islink(target) or os.readlink(target) != source:
        sys.exit(f"Skill destination already exists: {target}")
PYTHON
}

bridge=69efd711b98d028424098e6deeb77f0327e2dcd6
blender_skills=904f095d8f36a6e72adaebb08d07f884a074743d
three_skills=8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2
checkout ahujasid/mcp-for-blender "$bridge"
checkout arjun988/blender-skills "$blender_skills"
checkout majidmanzarpour/threejs-game-skills "$three_skills"
for skill in export-pipeline asset-optimization isometric-style; do
    link_skill "$art_dir/$blender_skills/.claude/skills/$skill"
done
for skill in threejs-aaa-graphics-builder threejs-debug-profiler threejs-qa-release; do
    link_skill "$art_dir/$three_skills/skills/$skill"
done

uv sync --project "$art_dir/$bridge" --locked --no-dev
server="$art_dir/$bridge/.venv/bin/mcp-for-blender"
"$server" install-addon --addons-dir "$art_dir/scripts/addons"
printf '%s\n' "$server" > "$art_dir/server-path"
install -m 755 "$(dirname "$0")/run.sh" "$art_dir/run.sh"
printf 'Installed six skills under %s and the Blender bridge under %s.\n' "$skills_dir" "$art_dir"
