# Codex, 2026-12-14

| | |
|---|---|
| Listing | Tx3 catalog at the release tag: <https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.agents/plugins/marketplace.json> (public since 2026-12-10T17:35:04Z, the `v0.2.0` commit) |
| Artifact | `tx3-skills@tx3` 0.2.0 from `https://github.com/tx3-lang/tx3-skills.git`, ref `v0.2.0` (commit `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082`); the installed plugin root is identical to the `v0.2.0` tree |
| Host | codex-cli 0.160.1 |
| Toolchain | tx3up 0.7.0 stable: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation **pass** (configuration level); Skill answer and in-host MCP call **not run** (needs a sign-in) |

## Initial state

An empty `HOME` and an empty `CODEX_HOME` inside it: no config, no plugins, no
marketplaces, no MCP servers, no Skills, no sign-in. The host process `PATH` was the fresh
tx3up `default/bin`, the Codex binary's directory, then the system directories only.

## Steps

```sh
export HOME="$SCRATCH/codex/home" CODEX_HOME="$HOME/.codex" XDG_CONFIG_HOME="$HOME/.config" \
       XDG_CACHE_HOME="$HOME/.cache" XDG_DATA_HOME="$HOME/.local/share" XDG_STATE_HOME="$HOME/.local/state"
export PATH="$TX3_ROOT/default/bin:$CODEX_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cd acme-protocols/transfer
codex plugin marketplace add tx3-lang/tx3-skills --ref v0.2.0
codex plugin add tx3-skills@tx3
codex plugin list; codex mcp list; codex mcp get tx3
codex exec --skip-git-repo-check 'What must my application supply to call transfer?'
```

## Results

1. **Install + activation** ([activation.txt](codex/activation.txt)): `tx3-skills@tx3`
   `installed, enabled`, version 0.2.0, source `https://github.com/tx3-lang/tx3-skills.git`, ref
   `v0.2.0`. The plugin's server `tx3` is configured `enabled`, transport stdio, command
   `tx3-mcp`. Codex starts the server only inside a session, so its start is not observed here.
2. **Skill answer: not run.** The clean `CODEX_HOME` has no sign-in; the host gets
   `401 Unauthorized` from the model API ([session-attempt.txt](codex/session-attempt.txt)).
   Copying the account's credential file into the scratch profile was not done.
3. **In-host MCP call: not run**, for the same reason.

## To finish this row

A Codex sign-in in the clean `CODEX_HOME`: `codex login --device-auth` (ChatGPT account),
or an OpenAI API key handed to `codex login --with-api-key` by a script that never prints
it. Then ask the developer question with `codex exec --json` in the project and record the
`tx3-skills:tx3-project` Skill and the `tx3` server's `tx3_inspect_project` call.
