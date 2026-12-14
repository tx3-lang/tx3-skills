# Codex, 2026-12-14

| | |
|---|---|
| Listing | Tx3 catalog at the release tag: <https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.agents/plugins/marketplace.json> (public since 2026-12-10T22:16:08Z, when the `v0.2.0` tag was first read back; the tagged commit is from 17:35:04Z) |
| Artifact | `tx3-skills@tx3` 0.2.0 from `https://github.com/tx3-lang/tx3-skills.git`, ref `v0.2.0` (commit `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082`); the installed plugin root is identical to the `v0.2.0` tree |
| Host | codex-cli 0.160.1, signed in with a ChatGPT account |
| Toolchain | tx3up 0.7.0 stable in a fresh root: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation **pass**, Skill answer **pass**, in-host MCP call **pass** |

## Initial state

An empty `HOME` and a `CODEX_HOME` that held only the account sign-in: no config, no
marketplaces, no MCP servers ("No MCP servers configured yet"), no Skills. The account brings
OpenAI's own default plugins from its remote catalog (`openai-templates`, `pages`, `sites`,
`plugin-management`, `work-pets`, `video-tool`, `visualize`); none of them is a Tx3 plugin or
server. The host process `PATH` was the fresh tx3up `default/bin`, the Codex binary's
directory, then the system directories only. The project is the public
[Transfer 0.1.0](https://github.com/open-tx3/acme-protocols/tree/065cb91a24893ea795027349386ce4da07e69229/transfer).

## Steps

```sh
export HOME="$SCRATCH/codex/home" CODEX_HOME="$SCRATCH/codex/codex-home" XDG_CONFIG_HOME="$HOME/.config" \
       XDG_CACHE_HOME="$HOME/.cache" XDG_DATA_HOME="$HOME/.local/share" XDG_STATE_HOME="$HOME/.local/state"
export PATH="$TX3_ROOT/default/bin:$CODEX_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
codex login --device-auth                     # the account holder signs in once
cd acme-protocols/transfer
codex plugin marketplace add tx3-lang/tx3-skills --ref v0.2.0
codex plugin add tx3-skills@tx3
codex plugin list; codex mcp list; codex mcp get tx3
codex exec --json -c 'approval_policy="on-request"' -c 'approvals_reviewer="auto_review"' \
  'What must my application supply to call the transfer transaction in this project?' < /dev/null
```

## Results

1. **Install + activation** ([activation.txt](codex/activation.txt), with the remote
   catalog's uninstalled entries left out): `tx3-skills@tx3` is `installed, enabled`, version
   0.2.0, source `https://github.com/tx3-lang/tx3-skills.git`, ref `v0.2.0`. The plugin's
   server `tx3` is `enabled`, transport stdio, command `tx3-mcp`. It started in the session below.
2. **Skill answer** ([session.jsonl](codex/session.jsonl), thread
   `01a2746c-7051-7001-a7f0-b95d0996910a`): Codex said it would "use the Tx3 language and project
   guides" and read the installed plugin's `skills/tx3-language/SKILL.md` and
   `skills/tx3-project/SKILL.md`, then the project. Its answer: `quantity: Int`, the amount in
   **lovelace** (2 ADA is `2000000`); `Sender`, the paying address, which covers the amount and
   fee and gets the change; `Receiver`, the destination address.
3. **In-host MCP call** (same session): server `tx3`, tool `tx3_inspect_project`, arguments
   `{"project_dir": "<absolute path of acme-protocols/transfer>"}`, status `completed`. The
   response: `ok: true`, one tx `transfer` with params `[{"name":"quantity","type":"Int"}]`,
   `input_count: 1`, `output_count: 2`, parties `["Sender","Receiver"]`, no diagnostics. This
   matches the immutable source.

Scratch paths are shown as `<scratch>` and `<codex_home>`, and the home folder as `<home>`.
Nothing from the sign-in is recorded.

## Notes

- **MCP calls need an approval in `codex exec`.** With the default non-interactive policy
  (`never`), Codex refuses the call: "MCP tool call requires approval, but approval policy is
  never" ([session-approval-never.jsonl](codex/session-approval-never.jsonl)). That session
  still answered correctly from the Skills and the source. The recorded run lets Codex's own
  `auto_review` reviewer approve requests (`approval_policy="on-request"`,
  `approvals_reviewer="auto_review"`), with the sandbox left at its read-only default. In the
  interactive `codex` TUI the developer approves the call when asked.
- `plugins."tx3-skills@tx3".mcp_servers.tx3.default_tools_approval_mode` with `approve` or
  `auto` did not lift the approval in `codex exec` 0.160.1.
- The toolchain is tx3up's current stable: trix 0.28.1 and tx3c 0.25.1, not 0.28.0 and 0.25.0.
