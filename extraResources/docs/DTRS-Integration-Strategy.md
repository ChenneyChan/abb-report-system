# DTRS Integration Strategy (Sute)

Last Updated: 2026-03-10 (Asia/Shanghai)  
Owner: Sute  
Status: Draft v2 (Scope Realigned)

## 1. 文档目的

基于最新沟通结论，冻结 Sute 侧可交付范围与报价口径，避免继续按 v1 的“大改造/第三系统”方向投入。

## 2. 输入依据（最新）

1. 第一次邮件（初始范围）：包含应用升级、DMZ 对接、DTRS 集成测试与文档。
2. 第二次邮件（范围收敛）：DTRS 团队提供了表/字段清单，Sute 仅需按对方表/字段定义提供数据库数据接口。
3. 附加留言（进一步收敛）：
   - “基本就是把数据库里面对应的数据传给他们，就好了。”
   - “可能需要把字段名 select as 成他们要的字段的名字，仅此而已。”
4. 附件：`Shanghai TableOrView.xlsx`。

## 3. 当前已确认事实

1. DTRS 当前诉求是数据库取数，不是应用系统重构。
2. 交付核心是一个可读数据对象（建议 View）+ 字段别名映射（`SELECT ... AS ...`）。
3. HE 侧 DMZ/数据库/DTRS 对接能力已规划，Sute 主要负责数据对象准备与联调。
4. 本轮范围不要求建设 Integration Gateway，不要求 Sute 改 DTRS 内部逻辑。

## 4. 数据范围（来自 Excel）

### 4.1 表范围

共 10 张表：

1. `Tran_Input`
2. `Tran_WBS`
3. `Tran_Induced`
4. `Tran_Separate`
5. `Tran_Iron`
6. `Tran_Load`
7. `Tran_Ratio`
8. `Tran_Resi`
9. `Tran_Temp1`
10. `Tran_Temp2`

### 4.2 字段规模

1. 表-字段对总数：`194`
2. 唯一字段名数：`153`
3. 存在大量同名字段（例如 `Tran_ID`、`Tran_Con`、`bPass`），必须通过别名消歧。

## 5. 方案基线（v2）

### 5.1 目标交付

按 DTRS 的 10 张目标表定义，提供 `10` 个受控 View（每张目标表对应一个 View），并按对方字段命名输出。

### 5.2 技术实现要点

1. 采用数据库视图方式统一暴露数据（不开放完整业务原表）。
2. 对输出字段统一使用 `SELECT ... AS <DTRS字段名>`。
3. 对重名源字段进行别名映射，避免冲突与歧义。
4. 必要时做基础格式统一：时间格式、空值策略、数值精度。
5. 仅授予 DTRS 账号对这 `10` 个 View 的只读权限。

### 5.3 关联策略（默认）

1. 主干建议：`Tran_Input` + `Tran_WBS`。
2. 其余测试数据按工作令主键和必要业务键拼接。
3. 若同一主键存在多条明细，按 DTRS 口径决定：
   - 展平多行；或
   - 取最新一行；或
   - 聚合输出。

## 6. 范围边界

### 6.1 In Scope（Sute 本次承诺）

1. 字段映射确认（源字段 -> DTRS 字段名）。
2. 10 个目标 View SQL 开发与发布。
3. 只读权限脚本与账号授权建议。
4. 联调支持与查询验证。
5. 交付文档（映射表、SQL、测试记录）。

### 6.2 Out of Scope（本轮不含）

1. Integration Gateway / Outbox / 消息重试机制建设。
2. 采集端与管理端应用功能开发。
3. OT->IT 终端迁移。
4. HE DMZ 基础设施开通与运维。
5. DTRS 侧逻辑开发、发布与审批流程。

## 7. 交付物清单

1. `DTRS 字段映射表 v1.0`（包含源表、源字段、目标字段、转换规则）。
2. `数据库脚本包`（View 建表脚本、授权脚本、回滚脚本）。
3. `联调测试记录`（样例查询、字段核对、问题清单与处理）。
4. `范围边界说明`（In/Out Scope + CR 触发规则）。

## 8. 验收标准（建议）

1. DTRS 清单字段覆盖率 100%。
2. 字段别名与 DTRS 要求一致。
3. 指定样本数据核对通过（双方签字）。
4. DTRS 账号可稳定只读访问这 `10` 个 View。
5. 文档与脚本可复用、可回滚。

## 9. 工期与报价（未税）

说明：以下按当前口径估算，最终以字段映射冻结结果为准。

1. 人天单价：`¥5,500 / 人天`
2. 预估工作量：`8-10 人天`
3. 预算区间：`¥44,000 - ¥55,000`
4. 建议报价：`¥55,000`（含常规沟通与 2 轮小改）
5. 风险预备金（10%）：`¥5,500`
6. 建议总额（未税）：`¥60,500`
7. 预计周期：`1.5-2 周`

## 10. 付款里程碑（建议）

1. 40%：范围与字段映射冻结后。
2. 40%：10 个 View 完成并联调通过后。
3. 20%：文档交付与最终验收后。

## 11. 风险与依赖

1. 若 DTRS 字段口径持续变更，将触发 CR。
2. 若多明细表未明确取值规则，存在返工风险。
3. 若数据库现有索引不足，可能影响查询性能。
4. 若联调窗口不可用，将影响计划工期。

## 12. 待确认事项（必须书面冻结）

1. 行粒度：按每个目标 View 分别定义（每工作令一行或多明细行）。
2. 多条记录取值规则：最新/全部/聚合。
3. 时间字段格式与时区口径。
4. 空值与默认值处理规则。
5. 数值精度与单位口径。
6. 字段名是否严格按 DTRS 清单命名。

## 13. 变更规则（CR）

以下情况触发变更单并重估工期/费用：

1. 新增表或新增大量字段。
2. 输出粒度从“单行”变为“多明细展开”或反向变更。
3. 新增复杂计算、历史回补或审计追溯要求。
4. 新增应用改造、网关建设或 DTRS 侧开发协作。

## 14. 基于当前项目数据库定义的补充分析

### 14.1 核心结论

结合 `extraResources/tableDefine-phase-i.sql`、项目现有代码中的数据模型，以及 DTRS Excel 附件，可以确认：

1. 当前项目数据库中不存在物理上的 `Tran_Input`、`Tran_WBS`、`Tran_Induced`、`Tran_Separate`、`Tran_Iron`、`Tran_Load`、`Tran_Ratio`、`Tran_Resi`、`Tran_Temp1`、`Tran_Temp2` 这 10 张表。
2. Excel 中的 `Tran_*` 更像 DTRS 期望的目标接口模型，而不是当前项目数据库的原始表结构。
3. 因此本次开发的实质，不是单纯写一个 `SELECT ... AS ...`，而是先完成“当前源库模型 -> DTRS 目标模型”的映射与展平，再生成 10 个目标 View。

### 14.2 当前项目数据库的源模型现状

当前项目存在新旧两套并行的数据模型：

1. 旧模型（在 `tableDefine-phase-i.sql` 中可见）：
   - `Workflow`
   - `pressureRecord`
   - `voltageRatioRecord`
   - `dcResistanceRecord`
   - `partialExchargeRecord`
   - `noiseRecord`
   - `loadRecord`
   - `noLoadRecord`
   - `insulationRecord`
   - `inductionRecord`
2. 新模型（在项目代码中已使用）：
   - `voltageCurrentRecord`
   - `voltageRatioInfoRecord`
   - `dcresistanceinfo`
   - `tempRiseCommonInfo`
   - `commonTempRiseConfigRecord`
   - `commonTempRiseTestRecord`
   - `commonTempRiseTestResistance`
   - `tempRiseCoolResistance`

判断：本次 DTRS 对接应优先基于新模型设计，旧模型作为兜底参考，不建议直接以旧宽表作为最终对外接口基线。

### 14.3 初步源表映射判断

根据字段语义和项目代码，当前可形成如下初步映射：

1. `Tran_Input`
   - 主来源建议：`Workflow`
   - 可覆盖字段：`Tran_ID`、`Tran_NO`、`Date`、`Test_By` 等
   - 风险字段：`Test_NO`、`Quantity`、`Accepted`、`Client`、`WBS_Element`
2. `Tran_WBS`
   - 主来源建议：`Workflow`
   - 可覆盖字段：`Tran_Type`、`Standard`、`Rating`、`Freq`、`Cooling_Type`、`Location`、`Ins_Class` 等
   - 风险字段：Excel 中字段较多，需逐项核对是否都有直接来源
3. `Tran_Induced`
   - 主来源建议：`voltageCurrentRecord`（`load_type = 感应`）
   - 旧模型参考：`inductionRecord`
4. `Tran_Separate`
   - 当前数据库中未发现明确直接对应表
   - 需业务进一步确认来源
5. `Tran_Iron`
   - 主来源建议：`voltageCurrentRecord`（`load_type = 空载`）
   - 旧模型参考：`noLoadRecord`
6. `Tran_Load`
   - 主来源建议：`voltageCurrentRecord`（`load_type = 负载`）
   - 旧模型参考：`loadRecord`
7. `Tran_Ratio`
   - 主来源建议：`voltageRatioInfoRecord`
   - 旧模型参考：`voltageRatioRecord`
8. `Tran_Resi`
   - 主来源建议：`dcresistanceinfo`
   - 旧模型参考：`dcResistanceRecord`
9. `Tran_Temp1`
   - 主来源建议：`commonTempRiseTestRecord`
10. `Tran_Temp2`
   - 主来源建议：`commonTempRiseTestResistance`
   - 补充来源：`tempRiseCoolResistance`

### 14.4 本次开发的实际工作内容

从工程实现角度，本次工作至少包含以下 5 项：

1. 建立完整字段映射矩阵
   - 为每个 DTRS 字段标记来源表、来源字段、转换规则、是否缺失
2. 识别缺口字段
   - 区分哪些字段是直接缺失、哪些字段可推导、哪些字段需业务豁免
3. 冻结行粒度与展平规则
   - 明确每个目标 View 是“每工作令一行”还是“允许同一工作令多行明细”
4. 设计并实现数据库接口层
   - 建议按 10 张目标表直接交付 10 个对外 View，必要时再补内部子视图
5. 完成对外字段别名与联调交付
   - `SELECT ... AS <DTRS字段名>`、只读授权、样例核对、测试记录

### 14.5 技术实现步骤（建议）

建议按如下顺序执行，避免返工：

1. 输出 `source-to-target mapping` 草表
   - 当前源表/字段 -> Excel 目标表/字段
   - 标注 `Direct / Transform / Derived / Missing / Unknown`
2. 组织一次字段确认会
   - 重点冻结缺失字段、空值规则、明细规则
3. 冻结 10 个目标 View 的行粒度
   - 这是 SQL 结构设计的前提条件
4. 冻结 1:N 明细表处理规则
   - 多分接、多绕组、多时间点是否展开、取最新或聚合
5. 先实现 10 个内部逻辑子视图
   - 例如 `vw_dtrs_tran_input`、`vw_dtrs_tran_wbs`、`vw_dtrs_tran_load`
6. 直接交付 10 个对外目标 View
   - 每个 View 对应 Excel 中一张目标表定义
7. 完成样例数据核对与权限交付
   - 包括只读账号、测试记录、验收签字材料

### 14.6 当前关键风险

1. `Tran_Separate` 来源未确认，可能导致范围补充。
2. `Tran_Input`、`Tran_WBS` 中部分字段当前库未直接找到，存在缺口。
3. 温升、变比、电阻等模块均存在 1:N 关系，若不先冻结粒度会导致 SQL 多次返工。
4. 若 DTRS 后续改为要求“单总 View”，则需新增多明细压缩和选取规则。

### 14.7 当前最需要书面确认的事项

1. `Tran_Separate` 的实际来源表或来源系统。
2. `Tran_Input` / `Tran_WBS` 缺口字段是否允许为空、是否由外部系统补充。
3. 10 个目标 View 各自的行粒度定义。
4. 多分接、多绕组、多温升时间点的取值策略。

## 15. 决策日志

1. 2026-03-08：v1 形成，主线为第三系统与完整集成改造。
2. 2026-03-10：根据第二次邮件和附加留言，范围收敛为“数据库大 View + 字段别名映射”。
3. 2026-03-10：确认本轮 Sute 交付不含第三系统与应用端重构。
4. 2026-03-10：结合 phase-i 数据库定义确认，Tran_* 为目标接口模型而非当前物理表，需先完成源目标映射与展平设计。
5. 2026-03-10：交付策略更新为按 DTRS 10 张目标表交付 10 个 View。



