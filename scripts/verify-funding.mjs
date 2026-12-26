import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const ref = require("/workspace/gn-funding-research/site/app.js");

// Load our TypeScript engine directly via Node 24 native TS stripping!
const mod = await import("../apps/gn-funding-planner/src/engine.ts");

const fields = [
  "B", "L", "M", "W", "F", "Q", "ratio", "wage", "can", "labourOK",
  "S", "I", "A", "P", "C", "oid", "oitc", "ordtc", "fed", "basic",
  "refunds", "gap", "net", "peak", "peakMonth"
];

// 1. Exact parity across all 5 presets (conservative + optimistic)
for (let i = 0; i < ref.presets.length; i++) {
  const refPreset = ref.presets[i];
  const ourPreset = mod.presets[i];
  for (const conservative of [true, false]) {
    const rRef = ref.compare({ ...refPreset.p, conservative });
    const rOur = mod.compare({ ...ourPreset.p, conservative });
    for (const f of fields) {
      const a = rRef.r[f];
      const b = rOur.r[f];
      if (typeof a === "number") {
        assert.ok(Math.abs(a - b) < 1e-6, `Preset ${i} (${conservative}) field ${f}: ${a} vs ${b}`);
      } else {
        assert.equal(a, b, `Preset ${i} (${conservative}) field ${f}`);
      }
    }
    assert.ok(Math.abs(rRef.delta - rOur.delta) < 1e-6, `Preset ${i} delta mismatch`);
    if (rRef.cross !== null) {
      assert.ok(Math.abs(rRef.cross - rOur.cross) < 1e-4, `Preset ${i} cross mismatch`);
    } else {
      assert.equal(rOur.cross, null);
    }
  }
}

// 2. Benchmark assertions on Owned IP Flagship (default preset)
const flagship = mod.compare(mod.presets[0].p);
assert.equal(Math.round(flagship.r.net), 152231, "Net cost benchmark $152,231");
assert.equal(Math.round(flagship.r.peak), 612500, "Peak cash bridge benchmark $612,500");
assert.equal(Math.round(flagship.cross), 7777093, "7-yr gross crossover benchmark $7,777,093");
assert.equal(Math.round(flagship.delta), 333436, "CMF tax-refund swing benchmark $333,436");

// 3. Stress-test 29% non-Ontario cliff
const cliffRef = ref.compare({ ...ref.presets[0].p, employee: 71, foreign: 29 });
const cliffOur = mod.compare({ ...mod.presets[0].p, employee: 71, foreign: 29 });
assert.equal(cliffOur.r.labourOK, false, "29% foreign must fail OIDMTC 80/25");
assert.equal(cliffOur.r.oid, 0, "OIDMTC must drop to $0 on cliff");
assert.ok(Math.abs(cliffRef.r.net - cliffOur.r.net) < 1e-6, "Cliff net cost parity");

// 4. Scan authored source files for em-dashes, en-dashes, and leaked private names/terms
const forbiddenWords = [
  "shawn", "fischtein", "simon", "chu", "gloyd", "gallego",
  "makers fund", "kingsoft", "kingame", "dumpster divers",
  "doormouse", "gaggle", "herbert", "domenic", "ggd"
];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, acc);
    else if (/\.(html|ts|tsx|css|json)$/.test(entry.name)) acc.push(p);
  }
  return acc;
}

const filesToCheck = [
  ...walk(path.join(process.cwd(), "hub")),
  ...walk(path.join(process.cwd(), "apps/gn-funding-planner/src")),
  path.join(process.cwd(), "apps/gn-funding-planner/index.html"),
];

for (const file of filesToCheck) {
  const txt = fs.readFileSync(file, "utf8");
  assert.ok(!txt.includes("\u2014"), `Em-dash found in ${file}`);
  assert.ok(!txt.includes("\u2013"), `En-dash found in ${file}`);
  const lower = txt.toLowerCase();
  for (const w of forbiddenWords) {
    assert.ok(!lower.includes(w), `Forbidden term "${w}" found in ${file}`);
  }
}

console.log("ALL VERIFICATION CHECKS PASSED!");
console.log({
  netCost: Math.round(flagship.r.net),
  peakCashBridge: Math.round(flagship.r.peak),
  crossover7Yr: Math.round(flagship.cross),
  taxRefundSwing: Math.round(flagship.delta),
  cliffOidmtc: cliffOur.r.oid,
  filesChecked: filesToCheck.length,
});
