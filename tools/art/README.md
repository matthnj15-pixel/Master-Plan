# Master Plan art tools

On a macOS or Linux development machine with Git, Python 3, uv, Blender, and Codex CLI, run `tools/art/install.sh`. It installs a commit-pinned MCP for Blender and its upstream Python lockfile, plus six skills for isometric composition, asset optimization, glTF export, Three.js graphics, profiling, and release QA. Files stay on the workstation. The installer uses `~/.local/share/master-plan-art` (or the XDG data directory) and links the selected skills into `~/.agents/skills`. Existing skills with the same name are preserved and reported as conflicts. Override the locations with `MASTER_PLAN_ART_DIR` and `MASTER_PLAN_SKILLS_DIR` if needed.

1. Run `tools/art/run.sh blender` to open a graphical Blender instance with the project add-on. Its default listener uses localhost on port 9876. Use the **MCP for Blender** sidebar to check the connection.
2. Register the installed launcher once with `codex mcp add master-plan-blender -- "${XDG_DATA_HOME:-$HOME/.local/share}/master-plan-art/run.sh" mcp`. Start a fresh Codex session in the project. If using a custom data directory, pass it to the MCP entry with `--env MASTER_PLAN_ART_DIR=/absolute/path`.
3. Ask Codex to inspect the add-on status, export a small mesh and a named entrance marker as a GLB, then verify both names in the exported scene. This exercises the entire local authoring connection. The launcher uses the add-on's safe execution mode and disables telemetry and update checks.

The graphical Blender process must stay open while MCP edits the scene. Blender's ordinary batch mode (`blender -b`) works for direct scripted exports. This add-on's interactive socket requires a display, including a virtual display on a headless build host.
