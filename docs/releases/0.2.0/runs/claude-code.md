# Claude Code, 2026-12-14

| | |
|---|---|
| Listing | Tx3 catalog at the release tag: <https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.claude-plugin/marketplace.json> (public since 2026-12-10T17:35:04Z, the `v0.2.0` commit) |
| Artifact | `tx3-skills@tx3` 0.2.0; the host recorded `gitCommitSha` `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082`, and the installed tree is identical to the `v0.2.0` tree |
| Host | Claude Code 2.1.346 |
| Toolchain | tx3up 0.7.0 stable: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Result | install + activation **pass**; Skill answer and in-host MCP call **not run** (needs a sign-in) |

## Initial state

An empty `HOME` (so an empty `~/.claude` and `~/.claude.json`: no plugins, no marketplaces,
no MCP servers, no user Skills) and the XDG directories inside it. The host process `PATH`
was the fresh tx3up `default/bin`, the Claude Code binary's directory, then the system
directories only. The project is the public Transfer 0.1.0 at
`065cb91a24893ea795027349386ce4da07e69229`.

## Steps

```sh
export HOME="$SCRATCH/claude/home" XDG_CONFIG_HOME="$HOME/.config" XDG_CACHE_HOME="$HOME/.cache" \
       XDG_DATA_HOME="$HOME/.local/share" XDG_STATE_HOME="$HOME/.local/state"
export PATH="$TX3_ROOT/default/bin:$CLAUDE_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cd acme-protocols/transfer
claude plugin marketplace add https://github.com/tx3-lang/tx3-skills.git#v0.2.0
claude plugin install tx3-skills@tx3
claude plugin list
claude mcp list        # after accepting the folder's trust prompt (recorded in the profile)
claude -p 'What must my application supply to call transfer?'
```

## Results

1. **Install + activation** ([activation.txt](claude-code/activation.txt)): the catalog was
   cloned at `v0.2.0`; `tx3-skills@tx3` installed at user scope, Version 0.2.0, enabled.
   `claude mcp list` first reported the server "Not checked (folder not trusted)"; with the
   project marked trusted in the scratch profile it reports
   `plugin:tx3-skills:tx3: tx3-mcp - ✔ Connected`.
2. **Skill answer: not run.** The clean profile has no Claude sign-in, and the host answers
   `Not logged in · Please run /login` ([session-attempt.txt](claude-code/session-attempt.txt)).
   The account's existing sign-in lives in the macOS keychain under the default profile, and
   copying a credential into the scratch profile was not done.
3. **In-host MCP call: not run**, for the same reason: the call needs a model session.

## To finish this row

A Claude sign-in in the clean profile: either `claude auth login` with this `HOME`, or a
long-lived token from `claude setup-token` handed to the host as `CLAUDE_CODE_OAUTH_TOKEN`
by a script that never prints it. Then ask the developer question in the project and record
the `tx3-project` Skill load and the `mcp__plugin_tx3-skills_tx3__tx3_inspect_project` call
(`claude -p --output-format stream-json --verbose`), and set the two checks in `matrix.json`.
