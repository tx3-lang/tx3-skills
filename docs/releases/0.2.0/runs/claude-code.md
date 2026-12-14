# Claude Code, 2026-12-14

| | |
|---|---|
| Listing | Tx3 catalog at the release tag: <https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.claude-plugin/marketplace.json> (public since 2026-12-10T22:16:08Z, when the `v0.2.0` tag was first read back; the tagged commit is from 17:35:04Z) |
| Artifact | `tx3-skills@tx3` 0.2.0; the host recorded `gitCommitSha` `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082`, and the installed tree is identical to the `v0.2.0` tree |
| Host | Claude Code 2.1.346, signed in with a Claude account |
| Toolchain | tx3up 0.7.0 stable in a fresh root: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation **pass**, Skill answer **pass**, in-host MCP call **pass** |

## Initial state

A `CLAUDE_CONFIG_DIR` that held only the account sign-in: no plugins, no marketplaces, no
MCP servers ("No MCP servers configured"), no user Skills; only Claude Code's built-in
plugins. The account's own claude.ai connectors also appear in `claude mcp list`; none of
them is a Tx3 server. The host process `PATH` was the fresh tx3up `default/bin`, the Claude
Code binary's directory, then the system directories only. The project is the public
[Transfer 0.1.0](https://github.com/open-tx3/acme-protocols/tree/065cb91a24893ea795027349386ce4da07e69229/transfer).

On macOS the sign-in sits in the login keychain, which the host finds through the real
`HOME`. The plugin was installed with a scratch `HOME`; the session ran with the real `HOME`
and the same clean `CLAUDE_CONFIG_DIR`, which replaces `~/.claude` for everything the host
reads (settings, plugins, Skills, MCP config).

## Steps

```sh
export CLAUDE_CONFIG_DIR="$SCRATCH/claude-config"
export PATH="$TX3_ROOT/default/bin:$CLAUDE_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
claude auth login                             # the account holder signs in once
cd acme-protocols/transfer
claude plugin marketplace add https://github.com/tx3-lang/tx3-skills.git#v0.2.0
claude plugin install tx3-skills@tx3
claude plugin list; claude mcp list
claude -p --output-format stream-json --verbose \
  --allowedTools 'mcp__plugin_tx3-skills_tx3__tx3_inspect_project' -- \
  'Load the tx3-project skill, then answer using the tx3 tools: what must my application supply to call the transfer transaction in this project? Name the parties and the units of each parameter.' < /dev/null
```

Only the Tx3 server's `tx3_inspect_project` was pre-approved; no permission mode was changed.

## Results

1. **Install + activation** ([activation.txt](claude-code/activation.txt)): the catalog was
   cloned at `v0.2.0`; `tx3-skills@tx3` installed at user scope, Version 0.2.0, enabled. Outside
   a session `claude mcp list` does not check the server in an untrusted folder; the session's
   `init` event ([session.jsonl](claude-code/session.jsonl)) lists
   `plugin:tx3-skills:tx3` as `connected` and the Skills `tx3-skills:tx3-language` and
   `tx3-skills:tx3-project`.
2. **Skill answer** (session `832fdf51-939c-461e-a8b0-b137450e4ed8`): the session called the
   `Skill` tool with `tx3-skills:tx3-project`, then answered: parties `Sender` (sends the ADA,
   pays the fee, receives the change) and `Receiver` (receives the ADA), both Cardano
   addresses; parameter `quantity: Int` in **lovelace** (1 ADA = 1,000,000 lovelace).
3. **In-host MCP call** (same session): tool `mcp__plugin_tx3-skills_tx3__tx3_inspect_project`
   with `{"project_dir": "<absolute path of acme-protocols/transfer>"}`. The response: `ok: true`,
   one tx `transfer` with params `[{"name":"quantity","type":"Int"}]`, `input_count: 1`,
   `output_count: 2`, parties `["Sender","Receiver"]`, no diagnostics. This matches the
   immutable source.

Scratch paths are shown as `<scratch>` and `<claude_config>`, the home folder as `<home>`.
Nothing from the sign-in is recorded.

## Notes

- **The Skill was named in the prompt**, as for OpenCode. To the plain question ("What must
  my application supply to call the transfer transaction in this project?") the session read
  the source with shell commands and answered correctly (quantity in lovelace, sender,
  receiver) without loading a Skill or calling the server.
- The toolchain is tx3up's current stable: trix 0.28.1 and tx3c 0.25.1, not 0.28.0 and 0.25.0.
