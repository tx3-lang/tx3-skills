# tx3-skills 0.2.0 release matrix

Each row installs the Tx3 plugin into a clean profile of one host and checks three things
against the public [Transfer 0.1.0 project](https://github.com/open-tx3/acme-protocols/tree/065cb91a24893ea795027349386ce4da07e69229/transfer):

1. **Install + activation**: the plugin installs from its public channel and the host lists
   its Skills and its local `tx3-mcp` server.
2. **Skill answer**: asked what an application must supply to call `transfer`, the host
   names the `Sender` and `Receiver` parties and `quantity` in lovelace.
3. **In-host MCP call**: the host calls the server's `tx3_inspect_project` with the project
   directory and gets `ok: true`, one `transfer(quantity: Int)`, the two parties, one input
   and two outputs.

Tested on 2026-12-14, macOS 26.7.3 (arm64), with the toolchain from tx3up 0.7.0's stable
channel in a fresh root: **tx3-mcp 0.5.0, trix 0.28.1, tx3c 0.25.1**, put on the host
process `PATH`. Source license: [Apache-2.0](https://github.com/tx3-lang/tx3-skills/blob/7be2ba9f25a6dfe157adcdf19e7d59aa63a01082/LICENSE).

## Matrix

| Host | Install + activation | Skill answer | In-host MCP call | Run record |
|---|---|---|---|---|
| Claude Code 2.1.346 | pass | pass | pass | [claude-code.md](runs/claude-code.md) |
| Codex CLI 0.160.1 | pass | pass | pass | [codex.md](runs/codex.md) |
| OpenCode 1.19.6 | pass | pass | pass | [opencode.md](runs/opencode.md) |
| Cursor CLI 2026.12.10 (**installed from source; listing in Cursor's review**) | pass | pass | pass | [cursor.md](runs/cursor.md) |

12 of 12 checks pass. The Cursor row is installed from its public source tag, not from the
Marketplace, while the listing is in Cursor's review (see Deviations).

## Listings and artifacts

| Host | Public listing | Available since | Install recipe | Source tag / commit | Tested artifact |
|---|---|---|---|---|---|
| Claude Code | [Tx3 catalog at v0.2.0](https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.claude-plugin/marketplace.json) | 2026-12-10T17:35:04Z | `claude plugin marketplace add https://github.com/tx3-lang/tx3-skills.git#v0.2.0`, then `claude plugin install tx3-skills@tx3` | `v0.2.0` / `7be2ba9` | installed `gitCommitSha` `7be2ba9f25a6dfe157adcdf19e7d59aa63a01082` |
| Codex | [Tx3 catalog at v0.2.0](https://github.com/tx3-lang/tx3-skills/blob/v0.2.0/.agents/plugins/marketplace.json) | 2026-12-10T17:35:04Z | `codex plugin marketplace add tx3-lang/tx3-skills --ref v0.2.0`, then `codex plugin add tx3-skills@tx3` | `v0.2.0` / `7be2ba9` | installed plugin root identical to the `v0.2.0` tree |
| OpenCode | [npm `opencode-tx3@0.2.0`](https://www.npmjs.com/package/opencode-tx3/v/0.2.0) | 2026-12-10T22:17:36Z | `"plugin": ["opencode-tx3@0.2.0"]` in the OpenCode config | `v0.2.0` / `7be2ba9` | `sha512-NlNyCgnu6lre31pZ17lVfEunxNjt3QInjCj6k7XD+2/UDKbXwMwXvNILEyw9vAbHMdUZ76fklD/zl/TDOzLq9g==` |
| Cursor | [cursor.com/marketplace/tx3-skills](https://cursor.com/marketplace/tx3-skills): **submitted 2026-12-12, in Cursor's review** | not yet public | tested from source: `git clone --branch cursor-v0.2.0 https://github.com/tx3-lang/tx3-skills` into the clean config's `plugins/local/`, loaded with `cursor-agent --plugin-dir` ([docs/cursor.md](../../cursor.md)) | `cursor-v0.2.0` / `58eaeb0` | local clone at `58eaeb029587a451a0d5e486bf37514f37f76474` |

Prerequisites on every host: `tx3-mcp` (and `trix` for project workflows) on the `PATH` the
host starts with, from [tx3up](https://github.com/tx3-lang/tx3up); a signed-in account or
model provider for the host's agent.

## Deviations

- **Cursor is tested from its public source, not from the Marketplace.** The listing is in
  Cursor's review. For the M1.2 report the maintainers decided (2026-12-14) that Cursor is shown as
  pending; the row is repeated from the Marketplace once the listing is public.
- **OpenCode 1.19.6, not 1.17.14.** OpenCode's free models, used so that no account was
  involved, refuse 1.17.14. 1.19.6 is inside the package's `engines.opencode` range.
- **The toolchain is tx3up's current stable**: trix 0.28.1 and tx3c 0.25.1, not 0.28.0 and
  0.25.0. Only the versions recorded here were tested.
- **No credentials were moved into the clean profiles.** Codex, Claude Code and Cursor were
  signed in inside their clean `CODEX_HOME`, `CLAUDE_CONFIG_DIR` and `CURSOR_CONFIG_DIR` by the
  account holder.
- **Codex's MCP call was approved by Codex's own reviewer.** `codex exec` refuses MCP calls
  under its default `never` policy; the run used `approval_policy="on-request"` with
  `approvals_reviewer="auto_review"`. See the Codex run record.

## Verify

```sh
node tests/release-matrix.mjs docs/releases/0.2.0            # checks matrix.json against the run records, prints the grid
node tests/release-matrix.mjs docs/releases/0.2.0 --online   # also reads the four public landing pages and artifacts today
node --test tests/*.test.mjs
```

The verifier exits 1 on a malformed matrix and 2 when the matrix is well formed but not all
twelve checks pass. It accepts the Cursor source install only because the row carries a
deviation. The machine-readable matrix is [matrix.json](matrix.json).

To repeat a row elsewhere, follow its run record with `SCRATCH` set to an empty directory.
`tx3up install` appends `TX3_ROOT` to your shell profiles; remove those lines afterwards if
the root was temporary.
