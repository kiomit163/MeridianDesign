# 提交计划（未执行 · 需授权）

> 当前工作树有 590 条用户改动；`still-house/**` 全部为 staged-but-uncommitted。
> 以下只提交本次精修范围，**不触碰**其余改动；执行前请确认。

## 1. 建议分支

```bash
git switch -c feat/still-house-refine-2026-11-29
```

`git switch -c` 会带着现有工作树/索引切换，不丢任何改动。

## 2. 纳入本次提交的路径

```text
showcase/dtc-storefront/still-house/**            # 样张 47 页、CSS/JS、DESIGN/SCREEN_SPEC/design.qa.yaml
showcase/dtc-storefront/still-house/.design-qa/** # 30 张 win32 基线（约 27MB）
showcase/dtc-storefront/still-house/reports/**
ai/selfcheck/showcase-static.mjs
ai/selfcheck/showcase-visual.mjs
ai/selfcheck/showcase-behavior.mjs
ai/selfcheck/showcase-perf.mjs
ai/selfcheck/showcase-data.test.mjs
ai/selfcheck/showcase-vendor-sync.test.mjs
ai/selfcheck/validate-config-flag.test.mjs
ai/selfcheck/codemods/showcase-w2.mjs
ai/selfcheck/r18-showcase-baseline.json
showcase/dtc-storefront/still-house/dead-classes-baseline.json
ai/validate.mjs
ai/site.css
meridian.showcase.json
package.json
.github/workflows/ci.yml
```

**不纳入**：`AUDIT-1.4.0.md`、`README.md`、`docs/**`、`components/**`、`prototypes/**`、`admin/**`、`ai/*` 其余 550 条既有改动。

## 3. 命令（人工执行）

```bash
git add \
  showcase/dtc-storefront/still-house \
  ai/selfcheck/showcase-static.mjs \
  ai/selfcheck/showcase-visual.mjs \
  ai/selfcheck/showcase-behavior.mjs \
  ai/selfcheck/showcase-perf.mjs \
  ai/selfcheck/showcase-data.test.mjs \
  ai/selfcheck/showcase-vendor-sync.test.mjs \
  ai/selfcheck/validate-config-flag.test.mjs \
  ai/selfcheck/codemods/showcase-w2.mjs \
  ai/selfcheck/r18-showcase-baseline.json \
  ai/validate.mjs ai/site.css \
  meridian.showcase.json package.json .github/workflows/ci.yml

git commit -m "refine(showcase): wiring gates, P0 remediation, state machine and candidate baselines"
```

> 注意：`git add showcase/dtc-storefront/still-house` 会包含整个样张（原本已是 staged 新文件），请确认这符合预期。

## 4. 不包含

- 不 push、不 tag、不 deploy。
- 不把 27MB 基线转 LFS（如需 LFS，另行决定）。
- 不修改 `DTC-Storefront-Benchmark.html`。
