function scalar(s) {
  s = s.trim();
  if (s === "") return null;
  if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
  if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(",").map((x) => scalar(x));
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s === "true") return true;
  if (s === "false") return false;
  return s;
}

export function parseQaYaml(text) {
  if (/: *[|>]\s*$/.test(text)) throw new Error("qa-yaml: block scalars are not supported");
  const root = {};
  const stack = [{ indent: -1, value: root }];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const indent = raw.length - raw.trimStart().length;
    const line = raw.trim().replace(/\s+#.*$/, "");
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const entry = stack[stack.length - 1];
    let top = entry.value;
    if (line.startsWith("- ")) {
      if (!Array.isArray(top)) {
        if (top && typeof top === "object" && Object.keys(top).length === 0 && entry.keyInParent !== undefined) {
          top = []; entry.parent[entry.keyInParent] = top; entry.value = top;
        } else continue;
      }
      const item = line.slice(2).trim();
      const kv = item.match(/^([^:\s][^:]*):(?:\s+(.*))?$/);
      if (kv) {
        const obj = {}; const k = kv[1].trim(); obj[k] = kv[2] === undefined ? {} : scalar(kv[2]);
        top.push(obj);
        stack.push({ indent: indent + 1, value: obj });
        if (kv[2] === undefined) stack.push({ indent: indent + 3, value: obj[k] });
      } else top.push(scalar(item));
      continue;
    }
    const m = line.match(/^([^:]+):(?:\s+(.*))?$/);
    if (!m || Array.isArray(top)) continue;
    const key = m[1].trim();
    const val = m[2] === undefined || m[2] === "" ? {} : scalar(m[2]);
    top[key] = val;
    if (val && typeof val === "object" && !Array.isArray(val)) stack.push({ indent, value: val, parent: top, keyInParent: key });
  }
  return root;
}
