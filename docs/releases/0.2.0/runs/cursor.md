# Cursor, 2026-12-14 (installed from source, not from the Marketplace)

> **Deviation, flagged.** This row installs the plugin from its public source tag, not from
> the Cursor Marketplace. The listing was submitted on 2026-12-12 and is in Cursor's review:
> <https://cursor.com/marketplace/tx3-skills> answers "Plugin Not Found" on 2026-12-14. For
> the M1.2 report the maintainers decided (2026-12-14) that Cursor is shown as pending. Once the
> listing is public, this row is repeated from the Marketplace.

| | |
|---|---|
| Listing | <https://cursor.com/marketplace/tx3-skills>: submitted 2026-12-12, in Cursor's review; not public |
| Artifact | local clone of `https://github.com/tx3-lang/tx3-skills` at tag `cursor-v0.2.0`, HEAD `58eaeb029587a451a0d5e486bf37514f37f76474`, `.cursor-plugin/plugin.json` version 0.2.0 |
| Host | Cursor CLI (`cursor-agent`) 2026.12.10-bbb5732, installed into the scratch `HOME` from `https://cursor.com/install` |
| Toolchain | tx3up 0.7.0 stable: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation, Skill answer and in-host MCP call **not run** (needs a sign-in) |

## Initial state

An empty `HOME` (no `~/.cursor`, no MCP config, no Skills, no sign-in) and the XDG
directories inside it. The host process `PATH` was the fresh tx3up `default/bin`, the
scratch `~/.local/bin` holding `cursor-agent`, then the system directories only.

## Steps

```sh
export HOME="$SCRATCH/cursor/home" XDG_CONFIG_HOME="$HOME/.config" XDG_CACHE_HOME="$HOME/.cache" \
       XDG_DATA_HOME="$HOME/.local/share" XDG_STATE_HOME="$HOME/.local/state"
export PATH="$TX3_ROOT/default/bin:$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
curl -fsSL https://cursor.com/install -o install.sh && bash install.sh
mkdir -p ~/.cursor/plugins/local
git clone --branch cursor-v0.2.0 https://github.com/tx3-lang/tx3-skills ~/.cursor/plugins/local/tx3-skills
cd acme-protocols/transfer
cursor-agent status; cursor-agent mcp list
cursor-agent -p 'What must my application supply to call transfer?'
```

## Results

1. **Install + activation: not run.** The plugin is in place at `cursor-v0.2.0`
   ([activation.txt](cursor/activation.txt)), but the signed-out CLI reports `Not logged in`
   and `No MCP servers configured`. Signed out, Cursor does not start plugin servers
   (docs/cursor.md, step 3), so whether it loads the plugin was not observed.
2. **Skill answer: not run.** `Authentication required. Please run 'agent login' first, or
   set CURSOR_API_KEY` ([session-attempt.txt](cursor/session-attempt.txt)).
3. **In-host MCP call: not run**, for the same reason.

## To finish this row

A Cursor sign-in in the clean profile: `cursor-agent login`, or a Cursor API key handed to
the host as `CURSOR_API_KEY` by a script that never prints it. If the CLI does not load
plugins from `~/.cursor/plugins/local`, the row needs the Cursor app with a clean user-data
directory instead. When the Marketplace listing is public, install from it and replace this
source row.
