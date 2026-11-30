import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const VENDOR = join(REPO, "showcase/dtc-storefront/still-house/assets/vendor/meridian");
const SOURCES = ["tokens.css", "brand-tokens.css", "meridian-ui.css", "site.css", "admin.css"];

const md5 = (file) => createHash("md5").update(readFileSync(file)).digest("hex");

test("showcase vendor: four CSS copies are byte-identical to ai/ source", () => {
  for (const name of SOURCES) {
    const src = join(REPO, "ai", name);
    const dst = join(VENDOR, name);
    assert.ok(existsSync(src), `source missing: ai/${name}`);
    assert.ok(existsSync(dst), `vendored copy missing: ${name}`);
    assert.equal(md5(dst), md5(src), `${name} drifted from ai/${name}`);
  }
});

test("showcase vendor: assets_md5.txt is the closed set (no on-disk file unrecorded, none stale)", () => {
  const manifest = join(VENDOR, "assets_md5.txt");
  assert.ok(existsSync(manifest), "assets_md5.txt missing");
  const lines = readFileSync(manifest, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const recorded = new Map();
  for (const line of lines) {
    const [hash, name] = line.split(/\s+/);
    assert.match(hash, /^[0-9a-f]{32}$/, `bad md5 line: ${line}`);
    recorded.set(name, hash);
  }
  const onDisk = readdirSync(VENDOR).filter((f) => f.endsWith(".css")).sort();
  assert.deepEqual([...recorded.keys()].sort(), onDisk, "manifest and vendor directory disagree");
  for (const [name, hash] of recorded) {
    assert.equal(md5(join(VENDOR, name)), hash, `${name}: recorded md5 does not match disk`);
  }
});
