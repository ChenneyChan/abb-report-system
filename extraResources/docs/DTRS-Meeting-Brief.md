# Customer Meeting Brief - DTRS Data View Alignment

Date: 2026-03-10  
Prepared by: Sute  
Version: v2.0 (Scope-Confirmed)

## 1) Meeting Objective

本次会议目标是冻结数据库侧交付口径，不再讨论第三系统建设：

1. 冻结 DTRS 字段清单与字段别名映射（`SELECT ... AS ...`）。
2. 冻结大 View 行粒度与多记录取值规则。
3. 冻结格式规则（时间、空值、精度、单位）。
4. 冻结验收样本与联调计划。

## 2) Confirmed Scope Baseline

根据最新邮件与留言，本轮范围已确认：

1. 由 Sute 提供一个包含所需信息的大 View。
2. 按 DTRS 要求使用字段别名输出。
3. 主要是“把数据库对应数据给到 DTRS”，不涉及第三系统开发。

## 3) In Scope / Out of Scope

### In Scope

1. 字段映射确认（源字段 -> DTRS 字段）。
2. 大 View SQL 交付。
3. 只读权限配置建议与授权脚本。
4. 联调支持与测试记录。

### Out of Scope

1. Integration Gateway / Outbox / 消息机制。
2. 采集端或管理端应用开发。
3. OT->IT 终端迁移与 DMZ 基础设施实施。
4. DTRS 侧程序逻辑开发。

## 4) Data Coverage Snapshot (from Excel)

1. 涉及表：10 张（`Tran_Input`、`Tran_WBS`、`Tran_Induced`、`Tran_Separate`、`Tran_Iron`、`Tran_Load`、`Tran_Ratio`、`Tran_Resi`、`Tran_Temp1`、`Tran_Temp2`）。
2. 表-字段对：194。
3. 唯一字段名：153。
4. 关键风险：重复字段名较多，必须做清晰别名映射。

## 5) Decisions Needed in This Meeting

1. 行粒度：每个 `Tran_ID` 一行，还是允许多明细行。
2. 多条记录处理：取最新 / 全量展开 / 聚合。
3. 字段命名：是否 100% 按 DTRS 字段名。
4. 时间/空值/精度/单位口径。
5. 验收样本清单与通过标准。

## 6) Proposed Agenda (45-60 mins)

1. 10 min - 范围与边界复核（In/Out Scope）
2. 20 min - 字段映射逐项确认（含 `AS` 命名）
3. 15 min - 粒度与取值规则确认
4. 10 min - 联调、验收、里程碑确认

## 7) Commercial Snapshot (Current Draft)

1. 单价：`¥5,500 / 人天`
2. 工作量：`8-10 人天`
3. 建议报价：`¥55,000`（未税）
4. 风险预备金（10%）：`¥5,500`
5. 建议总额（未税）：`¥60,500`
6. 周期：`1.5-2 周`

## 8) Expected Outputs

1. 冻结版字段映射表（v1.0）。
2. 冻结版大 View 规则（关联键、粒度、取值口径）。
3. 联调与验收计划（时间窗口、责任人）。
4. CR 触发规则（避免范围漂移）。

## 9) Risk Reminder

1. 字段口径未冻结会直接导致返工。
2. 多明细规则未冻结会影响 SQL 设计方向。
3. 若会议后新增“应用改造/网关”需求，应走 CR。

## 10) Action Owner Matrix

1. Sute：会后 2 个工作日内提交 SQL 初版与映射表。
2. DTRS 团队：确认字段命名与样本核对结果。
3. HE：协调只读账号、联调窗口与验收签字流程。
