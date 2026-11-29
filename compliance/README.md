# 合规证据矩阵（R-17）

本目录只记录“结构、数据、法律、所有者”四层证据，**不构成合规结论**。

- 单一事实源：`compliance/evidence-matrix.json`
- 门禁：`ai/selfcheck/compliance-matrix.test.mjs`
- 状态：`pending`（待法务/DPO/财税签字）、`blocked`（缺数据或供应商）、`accepted-risk`（需书面接受人与复审日期）

## 使用方式

1. 新增可见声明（AI 徽章、紧迫感、撤回、税注、CMP）前，先在矩阵登记一行。
2. `structure.exists=true` 只说明有组件或挂点；`dataTruth` 与 `legal.status` 必须另行确认。
3. 未经所有者签字，不得把 `pending` 改成任何“已合规”表述；仓库门禁会拒绝 `compliant` 字样。
4. 市场范围与法务结论变化时，更新 `markets` 与 `legal.note`，并保留历史版本。
