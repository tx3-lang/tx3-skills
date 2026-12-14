// Verifies a release matrix (docs/releases/<version>/matrix.json) and its run records.
//
//   node tests/release-matrix.mjs [docs/releases/0.2.0]            check the matrix, print the grid
//   node tests/release-matrix.mjs [docs/releases/0.2.0] --online   also read the public landing pages
//
// Exits 1 on a malformed matrix, and 2 when it is well formed but not all checks pass.
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const HOSTS = ["claude-code", "codex", "opencode", "cursor"]
export const CHECKS = ["install", "skill", "mcp"]
const STATUSES = ["pass", "fail", "not-run"]
const PUBLIC_CHANNELS = { "claude-code": "public-catalog", codex: "public-catalog", opencode: "npm", cursor: "marketplace" }
const FIELDS = ["host_version", "plugin_version", "install_channel", "listing_url", "listing_status", "install_recipe",
  "source_tag", "source_commit", "artifact_identity", "prerequisites", "test_date", "run_record"]

// Collect every string inside a JSON or JSONL record, so evidence from any host's log format can be searched.
function strings(value, out = []) {
  if (typeof value === "string") out.push(value)
  else if (value && typeof value === "object") for (const v of Object.values(value)) strings(v, out)
  return out
}

function evidenceStrings(file) {
  const text = readFileSync(file, "utf8")
  const out = [text]
  for (const line of text.split("\n")) {
    try { strings(JSON.parse(line), out) } catch { /* not a JSON line */ }
  }
  return out
}

// The tx3_inspect_project response the Transfer 0.1.0 project must produce.
export function transferErrors(result) {
  const errors = []
  if (!result || result.ok !== true) return ["response is not ok=true"]
  const txs = result.txs ?? []
  if (txs.length !== 1 || txs[0].name !== "transfer") errors.push("expected exactly one tx named transfer")
  const tx = txs[0] ?? {}
  const params = JSON.stringify(tx.params ?? [])
  if (params !== JSON.stringify([{ name: "quantity", type: "Int" }])) errors.push(`expected transfer(quantity: Int), got ${params}`)
  if (JSON.stringify([...(result.parties ?? [])].sort()) !== JSON.stringify(["Receiver", "Sender"])) errors.push("expected parties Sender and Receiver")
  if (tx.input_count !== 1) errors.push(`expected one input, got ${tx.input_count}`)
  if (tx.output_count !== 2) errors.push(`expected two outputs, got ${tx.output_count}`)
  return errors
}

function listingUrlErrors(row) {
  let url
  try { url = new URL(row.listing_url) } catch { return ["listing_url is not a URL"] }
  const parts = url.pathname.split("/").filter(Boolean)
  // A specific listing names the plugin or the catalog file at the release tag, not a site or a repository root.
  const repoRoot = url.hostname === "github.com" && !["blob", "tree"].includes(parts[2])
  if (parts.length < 2 || repoRoot || !/tx3/.test(url.pathname)) return [`listing_url ${row.listing_url} is not specific to the plugin`]
  return []
}

export function validateMatrix(matrix, dir) {
  const errors = []
  const rows = matrix.rows ?? []
  const hosts = rows.map((r) => r.host)
  for (const h of HOSTS) if (!hosts.includes(h)) errors.push(`missing row for ${h}`)
  if (new Set(hosts).size !== hosts.length) errors.push("duplicate host rows")
  for (const k of ["license_permalink", "transfer_project", "os"]) if (!matrix[k]) errors.push(`missing ${k}`)
  for (const k of ["tx3-mcp", "trix", "tx3c"]) if (!/^\d+\.\d+\.\d+$/.test(matrix.toolchain?.[k] ?? "")) errors.push(`toolchain ${k} needs an exact version`)

  for (const row of rows) {
    const at = (m) => errors.push(`${row.host}: ${m}`)
    for (const f of FIELDS) if (!row[f]) at(`missing ${f}`)
    if (row.test_date && !/^\d{4}-\d{2}-\d{2}$/.test(row.test_date)) at("test_date is not YYYY-MM-DD")
    if (row.source_commit && !/^[0-9a-f]{40}$/.test(row.source_commit)) at("source_commit is not a full SHA")
    for (const e of listingUrlErrors(row)) at(e)
    if (row.listing_status === "public" && !row.public_since) at("a public listing needs public_since")
    // A local candidate or source install stands in for a shipped channel only as a flagged deviation.
    if (row.install_channel !== PUBLIC_CHANNELS[row.host] && !row.deviation) at(`installed from ${row.install_channel}, not ${PUBLIC_CHANNELS[row.host]}, without a deviation`)
    if (dir && row.run_record && !existsSync(path.join(dir, row.run_record))) at(`run record ${row.run_record} not found`)

    for (const name of CHECKS) {
      const c = row.checks?.[name]
      if (!c) { at(`missing ${name} check`); continue }
      if (!STATUSES.includes(c.status)) at(`${name} status ${c.status} is not one of ${STATUSES}`)
      if (c.status !== "pass" && !c.reason) at(`${name} is ${c.status} without a reason`)
      const file = dir && c.evidence ? path.join(dir, c.evidence) : null
      if (!c.evidence || (dir && !existsSync(file))) { at(`${name} evidence missing`); continue }
      if (c.status !== "pass" || !dir) continue
      const found = evidenceStrings(file)
      if (name === "skill") {
        if (c.units !== "lovelace") at(`skill answer units ${c.units}, expected lovelace`)
        if (JSON.stringify([...(c.parties ?? [])].sort()) !== JSON.stringify(["Receiver", "Sender"])) at("skill answer must name Sender and Receiver")
        if (!found.some((s) => s.includes(c.skill))) at(`skill ${c.skill} not in its evidence`)
        if (!found.some((s) => s.includes("Sender") && s.includes("Receiver") && s.includes("lovelace"))) at("no answer in the evidence names Sender, Receiver and lovelace")
      }
      if (name === "mcp") {
        if (!/tx3_inspect_project$/.test(c.tool ?? "")) at(`mcp tool ${c.tool} is not tx3_inspect_project`)
        for (const e of transferErrors(c.result)) at(`mcp ${e}`)
        const same = found.some((s) => { try { return JSON.stringify(JSON.parse(s)) === JSON.stringify(c.result) } catch { return false } })
        if (!same) at("mcp result is not the response recorded in its evidence")
      }
    }
  }
  return errors
}

export function grid(matrix) {
  const lines = [`host         ${CHECKS.map((k) => k.padEnd(9)).join("")}channel`]
  let passed = 0
  for (const row of matrix.rows) {
    const cells = CHECKS.map((k) => (row.checks?.[k]?.status ?? "-").padEnd(9))
    passed += CHECKS.filter((k) => row.checks?.[k]?.status === "pass").length
    lines.push(`${row.host.padEnd(13)}${cells.join("")}${row.install_channel}${row.deviation ? " (deviation)" : ""}`)
  }
  return { text: lines.join("\n"), passed, total: matrix.rows.length * CHECKS.length }
}

// Reads the public landing pages and the tested artifacts as they stand today.
export async function checkOnline(matrix) {
  const out = []
  for (const row of matrix.rows) {
    let note
    try {
      if (row.host === "opencode") {
        const meta = await (await fetch(`https://registry.npmjs.org/opencode-tx3/${row.plugin_version}`)).json()
        note = `npm ${meta.version} ${meta.dist?.integrity}`
      } else if (row.host === "cursor") {
        const html = await (await fetch(row.listing_url)).text()
        note = /Plugin Not Found/i.test(html) ? "listing answers 'Plugin Not Found'" : "listing page present"
      } else {
        const raw = row.listing_url.replace("https://github.com/", "https://raw.githubusercontent.com/").replace("/blob/", "/")
        const catalog = await (await fetch(raw)).json()
        note = `catalog pins ${JSON.stringify(catalog.plugins?.[0]?.source)}`
      }
    } catch (e) { note = `unreachable: ${e.message}` }
    out.push(`${row.host}: ${note}`)
  }
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const here = path.dirname(fileURLToPath(import.meta.url))
  const dir = path.resolve(args.find((a) => !a.startsWith("--")) ?? path.join(here, "..", "docs", "releases", "0.2.0"))
  const matrix = JSON.parse(readFileSync(path.join(dir, "matrix.json"), "utf8"))
  const errors = validateMatrix(matrix, dir)
  const g = grid(matrix)
  console.log(g.text)
  console.log(`${g.passed}/${g.total} checks pass`)
  for (const row of matrix.rows) if (row.deviation) console.log(`DEVIATION ${row.host}: ${row.deviation}`)
  if (args.includes("--online")) for (const l of await checkOnline(matrix)) console.log(l)
  for (const e of errors) console.error(`ERROR ${e}`)
  process.exit(errors.length ? 1 : g.passed === g.total ? 0 : 2)
}
