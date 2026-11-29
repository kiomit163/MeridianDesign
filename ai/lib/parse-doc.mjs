export const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12 };

// R17 只看候选行：字重数字或"字号/行高 + 冒号"。区段例外需要最近标题，
// 因此 numeric 事实携带 heading，规则不必回读全文。
const NUMERIC_CANDIDATE = /\b(?:450|550|650)\b|(?:font-size|line-height)\s*[:：]|(?:字号|行高)\s*[:：]/;

// R14 只管设计版本。运行时/工具链版本（Node 22、Chrome 131…）不是发布版本，
// 出现在同一行时按“行有运行时关键词 + 主版本 ≥18”跳过，避免计划/评审文档里的
// `Node v22.11.0` 被误判为设计版本引用。
const RUNTIME_CTX = /\b(?:Node(?:\.js)?|node|Chrome|Chromium|Firefox|Safari)\b/;

export function parseDoc(src, path = "") {
  const out = [];
  let heading = "";
  src.split(/\r?\n/).forEach((line, i) => {
    const h = line.match(/^#{1,6}\s+(.*)$/);
    if (h) heading = h[1].trim();
    for (const m of line.matchAll(/(?:docs|storefront|admin|components)\/(\d{2})[\w-]*\.md\s*§([一二三四五六七八九十]+)/g))
      out.push({ type: "docref", kind: "section", file: m[1], section: m[2], line: i + 1 });
    for (const m of line.matchAll(/(?:第\s*)?(\d{2})\s*章/g))
      out.push({ type: "docref", kind: "chapter", file: m[1], line: i + 1 });
    for (const m of line.matchAll(/\bv(\d+\.\d+\.\d+)\b/g)) {
      if (RUNTIME_CTX.test(line) && Number(m[1].split(".")[0]) >= 18) continue;
      out.push({ type: "docref", kind: "version", target: m[1], line: i + 1 });
    }
    if (NUMERIC_CANDIDATE.test(line))
      out.push({ type: "numeric", text: line, heading, line: i + 1 });
  });
  return out;
}

export function headingsOf(src) {
  return [...src.matchAll(/^##\s+(?:([一二三四五六七八九十]+)、)?(.*)$/gm)]
    .map((m) => ({ numeral: CN_NUM[m[1]] ?? null, title: m[2].trim() }));
}
