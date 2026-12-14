# Cursor, 2026-12-14 (installed from source, not from the Marketplace)

> **Deviation, flagged.** This row installs the plugin from its public source tag, not from
> the Cursor Marketplace. The listing was submitted on 2026-12-12 and is in Cursor's review:
> <https://cursor.com/marketplace/tx3-skills> answers "Plugin Not Found" on 2026-12-14. For
> the M1.2 report the maintainers decided (2026-12-14) that Cursor is shown as pending. Once the
> listing is public, this row is repeated from the Marketplace.

| | |
|---|---|
| Listing | <https://cursor.com/marketplace/tx3-skills>: submitted 2026-12-12, in Cursor's review; not public |
| Artifact | clone of `https://github.com/tx3-lang/tx3-skills` at tag `cursor-v0.2.0`, HEAD `58eaeb029587a451a0d5e486bf37514f37f76474`, `.cursor-plugin/plugin.json` version 0.2.0 |
| Host | Cursor CLI (`cursor-agent`) 2026.12.10-bbb5732, signed in with a Cursor account, model `Auto` |
| Toolchain | tx3up 0.7.0 stable in a fresh root: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation **pass**, Skill answer **pass**, in-host MCP call **pass** (all from source) |

## Initial state

Clean `CURSOR_CONFIG_DIR` and `CURSOR_DATA_DIR` that held only the account sign-in and the
CLI's default settings: no MCP config ("No MCP servers configured"), no plugins, no Skills.
The user's `~/.cursor` (the Cursor app's state) was not read or written: the CLI keeps its
config in `CURSOR_CONFIG_DIR`, and the sign-in in the macOS login keychain, which it finds
through the real `HOME`. The host process `PATH` was the fresh tx3up `default/bin`, the
`cursor-agent` directory, then the system directories only. The project is the public
[Transfer 0.1.0](https://github.com/open-tx3/acme-protocols/tree/065cb91a24893ea795027349386ce4da07e69229/transfer).

## Steps

```sh
export CURSOR_CONFIG_DIR="$SCRATCH/cursor/config" CURSOR_DATA_DIR="$SCRATCH/cursor/data"
export PATH="$TX3_ROOT/default/bin:$CURSOR_AGENT_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cursor-agent login                            # the account holder signs in once
git clone --branch cursor-v0.2.0 https://github.com/tx3-lang/tx3-skills "$CURSOR_CONFIG_DIR/plugins/local/tx3-skills"
# allow only the Tx3 tool: in $CURSOR_CONFIG_DIR/cli-config.json
#   "permissions": {"allow": ["Mcp(plugin-tx3-skills-tx3:tx3_inspect_project)"], "deny": []}
cd acme-protocols/transfer
cursor-agent -p --output-format stream-json --trust --approve-mcps \
  --plugin-dir "$CURSOR_CONFIG_DIR/plugins/local/tx3-skills" \
  'Load the tx3-project skill, then answer using the tx3 tools: what must my application supply to call the transfer transaction in this project? Name the parties and the units of each parameter.' < /dev/null
```

`--trust` trusts the project folder and `--approve-mcps` approves loading the plugin's
server. Tool permissions stayed in allowlist mode with only `tx3_inspect_project` allowed;
`--force` was not used.

## Results

1. **Install + activation** ([activation.txt](cursor/activation.txt),
   [session.jsonl](cursor/session.jsonl), session `0f37798b-419f-42e7-b6aa-f30125014c7a`): the
   clone is at `cursor-v0.2.0` (`58eaeb0`), version 0.2.0. `cursor-agent mcp list` reads only
   `mcp.json` files and does not show plugin servers, and the CLI did not pick up the plugin
   from `$CURSOR_CONFIG_DIR/plugins/local` on its own, so the session loads it with
   `--plugin-dir`. In the session the server `plugin-tx3-skills-tx3` reports
   `namespaceStatus: ready` and lists the `tx3_*` tools.
2. **Skill answer**: the session read the plugin's `skills/tx3-project/SKILL.md` and answered:
   parties **Sender** (bech32 address that sends ADA, pays fees and gets the change) and
   **Receiver** (bech32 address that receives ADA); parameter `quantity: Int` in **lovelace**
   (1 ADA = 1,000,000 lovelace).
3. **In-host MCP call**: `plugin-tx3-skills-tx3` / `tx3_inspect_project` with
   `{"project_dir": "<absolute path of acme-protocols/transfer>"}`. The response: `ok: true`,
   one tx `transfer` with params `[{"name":"quantity","type":"Int"}]`, `input_count: 1`,
   `output_count: 2`, parties `["Sender","Receiver"]`, no diagnostics. This matches the
   immutable source.

Scratch paths are shown as `<scratch>` and `<cursor>`, the home folder as `<home>`, and the
account as `<account>`. Nothing from the sign-in is recorded.

## Notes

- As for OpenCode and Claude Code, the prompt named the Skill.
- docs/cursor.md describes the Cursor app's local-plugin folder `~/.cursor/plugins/local`.
  This run used the CLI with a clean config instead, so that the app's `~/.cursor` was not
  touched, and loaded the same clone with `--plugin-dir`.
- The toolchain is tx3up's current stable: trix 0.28.1 and tx3c 0.25.1, not 0.28.0 and 0.25.0.
