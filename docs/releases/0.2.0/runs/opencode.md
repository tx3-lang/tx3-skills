# OpenCode, 2026-12-14

| | |
|---|---|
| Listing | <https://www.npmjs.com/package/opencode-tx3/v/0.2.0> (published 2026-12-10T22:17:36Z) |
| Artifact | `opencode-tx3@0.2.0`, integrity `sha512-NlNyCgnu6lre31pZ17lVfEunxNjt3QInjCj6k7XD+2/UDKbXwMwXvNILEyw9vAbHMdUZ76fklD/zl/TDOzLq9g==` |
| Source | tag `v0.2.0`, commit `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082`; the installed `opencode/index.mjs`, `skills/` and `package.json` are identical to that tree |
| Host | OpenCode 1.19.6 (see Deviations) |
| Toolchain | tx3up 0.7.0 stable: tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1 |
| OS | macOS 26.7.3, arm64 |
| Model | `opencode/big-pickle`, OpenCode's free model: no account and no credential was used |
| Result | install + activation **pass**, Skill answer **pass**, in-host MCP call **pass** |

## Initial state

An empty `HOME` with the XDG directories and the npm cache inside it, so no global
OpenCode config, no `~/.claude/skills` or `~/.agents/skills`, no Tx3 server and an empty
package cache. The only file before the first start:

```json
// $XDG_CONFIG_HOME/opencode/opencode.json
{"$schema":"https://opencode.ai/config.json","plugin":["opencode-tx3@0.2.0"]}
```

The project is the public [Transfer 0.1.0](https://github.com/open-tx3/acme-protocols/tree/065cb91a24893ea795027349386ce4da07e69229/transfer),
cloned at `065cb91a24893ea795027349386ce4da07e69229`. The host process `PATH` was the fresh
tx3up `default/bin`, the OpenCode binary, then the system directories only.

## Steps

```sh
export HOME="$SCRATCH/opencode/home"
export XDG_CONFIG_HOME="$HOME/.config" XDG_DATA_HOME="$HOME/.local/share" \
       XDG_CACHE_HOME="$HOME/.cache" XDG_STATE_HOME="$HOME/.local/state" npm_config_cache="$HOME/.npm"
export TX3_ROOT="$SCRATCH/tx3root"; tx3up install            # toolchain into a fresh root
export PATH="$TX3_ROOT/default/bin:$OPENCODE_BIN:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
mkdir -p "$XDG_CONFIG_HOME/opencode"
echo '{"$schema":"https://opencode.ai/config.json","plugin":["opencode-tx3@0.2.0"]}' > "$XDG_CONFIG_HOME/opencode/opencode.json"
git clone https://github.com/open-tx3/acme-protocols && git -C acme-protocols checkout 065cb91a24893ea795027349386ce4da07e69229
cd acme-protocols/transfer
opencode debug skill; opencode mcp list; opencode debug config        # activation.txt
opencode run --model opencode/big-pickle --format json \
  'What must my application supply to call the transfer transaction in this project?' < /dev/null
opencode run --model opencode/big-pickle --format json \
  'Load the tx3-project skill, then answer: what must my application supply to call the transfer transaction in this project? Name the parties and the units of each parameter.' < /dev/null
```

## Results

1. **Install + activation** ([activation.txt](opencode/activation.txt)): OpenCode fetched
   `opencode-tx3@0.2.0` from npm on first start. `opencode debug skill` lists `tx3-language` and
   `tx3-project` from the installed package; `opencode mcp list` shows `tx3` connected, running
   `tx3-mcp`; the resolved config carries `mcp.tx3` and the package's `skills/` path.
2. **Skill answer** ([session-2-skill.jsonl](opencode/session-2-skill.jsonl), session
   `ses_d8ba4fb9cffeCdrk465o8bYBf7`): the session loaded the `tx3-project` Skill (tool `skill`,
   input `{"name":"tx3-project"}`), called the server, read `main.tx3`, and answered: parties
   `Sender` (sends the ADA, pays the fee, receives change) and `Receiver`, both addresses;
   parameter `quantity: Int` in **lovelace** (1 ADA = 1,000,000 lovelace).
3. **In-host MCP call** ([session-1-question.jsonl](opencode/session-1-question.jsonl), session
   `ses_d8ba5666fffe5c2VXSseDAxQ6d`): to the plain developer question, the first action was
   the tool `tx3_tx3_inspect_project` with `{"project_dir": "<absolute path of acme-protocols/transfer>"}`.
   The response: `ok: true`, one tx `transfer` with params `[{"name":"quantity","type":"Int"}]`,
   `input_count: 1`, `output_count: 2`, parties `["Sender","Receiver"]`, no diagnostics. This
   matches the immutable source. The full response is in the record and in `matrix.json`.

Scratch paths are shown as `<scratch>` and the local user name as `user` in the records.

## Deviations

- **OpenCode 1.19.6 instead of 1.17.14.** OpenCode's free models refuse 1.17.14 ("Update
  OpenCode to the latest version to use free models"), and no account was to be used. 1.19.6
  (npm `opencode-ai@1.19.6`, the latest) is inside the package's `engines.opencode`
  `>=1.17.14 <2`. It was installed into the scratch folder only.
- **The Skill was named in the second prompt.** To the unprompted question (session 1) the
  model went straight to the server and the source and answered correctly (Sender, Receiver,
  quantity in lovelace) without loading a Skill. Session 2 asked it to load `tx3-project`
  first, which is the Skill check recorded here.
- The toolchain is tx3up's current stable: trix 0.28.1 and tx3c 0.25.1, not 0.28.0 and 0.25.0.

## Repeat outside this machine

Run the steps above with `SCRATCH` set to any empty directory and `OPENCODE_BIN` to the
directory holding an OpenCode 1.19.x binary (`npm i --prefix "$SCRATCH/oc" opencode-ai@1.19.6`,
then `$SCRATCH/oc/node_modules/.bin`). Delete `$SCRATCH` afterwards.
