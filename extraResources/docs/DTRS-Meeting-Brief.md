# Customer Meeting Brief - DTRS Integration

Date: 2026-03-08  
Prepared by: Sute  
Version: v1.0 (Pre-Meeting)

## 1) Meeting Objective

在一次会议内完成以下事项确认并形成可签字的结论：

1. 明确 DTRS 集成模式（Pull / Push / Hybrid）
2. 明确是否采用第三系统（Integration Gateway）
3. 冻结首期数据范围、接口口径与验收标准
4. 明确双方职责边界（Sute / HE / DTRS 团队）

## 2) Background (Current Situation)

1. Sute 现有两套系统：采集测试系统（WPF）与数据管理报表系统（Electron）。
2. HE 已规划 DMZ、数据库与 DTRS 集成基础条件。
3. 当前建议采用受控数据接口，避免直接开放完整业务库。

## 3) Decisions Needed Today

1. 集成模式最终拍板：`DTRS 轮询拉取` 或 `Sute 主动推送`
2. 架构拍板：`是否建设 Integration Gateway`
3. 首期模块清单：workflow、温升、电阻、变比、功率等纳入范围
4. 数据发布规则：何时可被 DTRS 消费（完成/审核后）
5. 增量机制：`updated_at + data_version + status`（或替代方案）
6. 验收指标：成功率、时延、对账一致率、补偿时限

## 4) Recommended Direction (Sute Proposal)

推荐：建设 DMZ 常驻的 `Integration Gateway`（轻量第三系统）

原因：

1. 统一处理幂等、重试、补偿、审计
2. 解耦业务系统与 DTRS，降低后续变更风险
3. 提升安全可控性（权限、白名单、审计）

备选：不做第三系统，由 DTRS 轮询受控视图（仅适合预算/周期受限场景）。

## 5) Commercial Snapshot (Draft)

1. 方案 A（含第三系统）：约 `90 人天`，未税建议总额 `¥544,500`（含 10% 风险预备金）
2. 方案 B（无第三系统）：约 `58 人天`，未税建议总额 `¥366,850`（含 15% 风险预备金）

说明：以上为草案，最终以冻结范围和接口契约为准。

## 6) Proposed Agenda (60-90 mins)

1. 10 min - 目标与现状对齐
2. 20 min - 架构与集成模式决策（含第三系统）
3. 20 min - 数据范围与接口口径确认
4. 15 min - 责任边界、验收标准、里程碑
5. 10 min - 风险与未决项归档，确认会后动作

## 7) Inputs Required from HE / DTRS Team

1. DTRS 接口方式与技术限制（API/DB）
2. 字段字典与目标数据模型（v1）
3. 网络与安全约束（端口、TLS、白名单、账号策略）
4. UAT 环境与时间窗口
5. 上线审批流程与回滚要求

## 8) Expected Outputs (Meeting Deliverables)

1. 决策记录（架构与模式）  
2. 接口契约 v1.0（字段、单位、时区、空值、状态）  
3. RACI 责任矩阵（Sute/HE/DTRS）  
4. 验收标准清单与里程碑计划  
5. 商务边界与 CR（变更单）触发规则  

## 9) Key Risks If Not Confirmed

1. 范围漂移导致报价失真与周期失控
2. DTRS 口径不一致导致返工
3. 安全审批未前置导致上线延期

## 10) Next Action Owner Matrix

1. Sute：提供接口映射草案、改造清单、实施计划（T+2 工作日）
2. HE IT/OT：确认 DMZ 与账号权限策略（T+5 工作日）
3. DTRS 团队：提供目标字段与接入规范（T+5 工作日）

