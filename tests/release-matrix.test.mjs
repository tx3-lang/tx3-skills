// Run with: node --test tests/*.test.mjs
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import { transferErrors, validateMatrix } from "./release-matrix.mjs"

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "releases", "0.2.0")
const load = () => JSON.parse(readFileSync(path.join(DIR, "matrix.json"), "utf8"))
const row = (m, host) => m.rows.find((r) => r.host === host)
const has = (errors, re) => assert.ok(errors.some((e) => re.test(e)), `expected ${re} in ${JSON.stringify(errors)}`)

test("the 0.2.0 matrix is well formed and its passing checks match their evidence", () => {
  assert.deepEqual(validateMatrix(load(), DIR), [])
})

test("the Cursor source install is accepted only as a flagged deviation", () => {
  const m = load()
  assert.equal(row(m, "cursor").install_channel, "source")
  assert.match(row(m, "cursor").deviation, /not from the Cursor Marketplace/)
  row(m, "cursor").deviation = null
  has(validateMatrix(m, DIR), /cursor: installed from source, not marketplace, without a deviation/)
})

test("a local candidate substituted for a shipped install is rejected", () => {
  const m = load()
  row(m, "opencode").install_channel = "local-candidate"
  has(validateMatrix(m, DIR), /opencode: installed from local-candidate/)
})

test("a missing run, host or check is rejected", () => {
  const m = load()
  row(m, "codex").run_record = "runs/nowhere.md"
  delete row(m, "claude-code").checks.mcp
  m.rows = m.rows.filter((r) => r.host !== "opencode").concat([row(m, "codex")])
  const errors = validateMatrix(m, DIR)
  has(errors, /missing row for opencode/)
  has(errors, /duplicate host rows/)
  has(errors, /codex: run record runs\/nowhere\.md not found/)
  has(errors, /claude-code: missing mcp check/)
})

test("a check that did not pass needs a reason", () => {
  const m = load()
  row(m, "cursor").checks.skill = { status: "not-run", evidence: "runs/cursor/session.jsonl" }
  row(m, "codex").checks.mcp = { status: "fail", evidence: "runs/codex/session.jsonl" }
  const errors = validateMatrix(m, DIR)
  has(errors, /cursor: skill is not-run without a reason/)
  has(errors, /codex: mcp is fail without a reason/)
})

test("a wrong recipient or wrong units in the Skill answer are rejected", () => {
  const m = load()
  row(m, "opencode").checks.skill.parties = ["Sender", "Alice"]
  row(m, "opencode").checks.skill.units = "ADA"
  const errors = validateMatrix(m, DIR)
  has(errors, /must name Sender and Receiver/)
  has(errors, /units ADA, expected lovelace/)
})

test("a wrong output count or a missing tool is rejected", () => {
  const m = load()
  const mcp = row(m, "opencode").checks.mcp
  mcp.result.txs[0].output_count = 1
  mcp.tool = "tx3_check"
  const errors = validateMatrix(m, DIR)
  has(errors, /expected two outputs, got 1/)
  has(errors, /not tx3_inspect_project/)
  has(errors, /not the response recorded in its evidence/)
})

test("the Transfer response check names each wrong field", () => {
  assert.deepEqual(transferErrors({ ok: false }), ["response is not ok=true"])
  const bad = { ok: true, parties: ["Sender"], txs: [{ name: "transfer", params: [{ name: "quantity", type: "Bytes" }], input_count: 2, output_count: 2 }] }
  const errors = transferErrors(bad)
  has(errors, /quantity: Int/)
  has(errors, /Sender and Receiver/)
  has(errors, /one input, got 2/)
})

test("a nonspecific listing URL and incomplete fields are rejected", () => {
  const m = load()
  row(m, "cursor").listing_url = "https://cursor.com/marketplace"
  row(m, "claude-code").listing_url = "https://github.com/tx3-lang/tx3-skills"
  row(m, "codex").test_date = "14 Dec"
  delete row(m, "opencode").host_version
  delete m.toolchain.trix
  const errors = validateMatrix(m, DIR)
  has(errors, /cursor: listing_url .* is not specific/)
  has(errors, /claude-code: listing_url .* is not specific/)
  has(errors, /codex: test_date/)
  has(errors, /opencode: missing host_version/)
  has(errors, /toolchain trix needs an exact version/)
})
