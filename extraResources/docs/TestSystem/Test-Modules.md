---
created: 2026-03-08T18:38:23 (UTC +08:00)
tags: [ChenneyChan/data-manager-system,ChenneyChan,data-manager-system,documentation,wiki,codebase,AI documentation,Devin,Test Modules]
source: https://deepwiki.com/ChenneyChan/data-manager-system/2-test-modules
author: DeepWiki
---

# Test Modules |

> ## Excerpt
> This page provides an overview of the four main test module categories in the ABBDataManagerSystem, describes the shared architectural patterns they all follow, and serves as a navigation index to the

---
Relevant source files

-   [ABBDataManagerSystem/MainWindow.xaml](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml)
-   [ABBDataManagerSystem/MainWindow.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs)
-   [ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs)
-   [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml)
-   [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs)
-   [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs)
-   [ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs)

This page provides an overview of the four main test module categories in the ABBDataManagerSystem, describes the shared architectural patterns they all follow, and serves as a navigation index to the detailed sub-pages for each module.

For context on how modules are launched and hosted in the application shell, see [Application Shell](https://deepwiki.com/ChenneyChan/data-manager-system/1.1-application-shell). For the workflow selection mechanism that feeds data into every module, see [Workflow Management](https://deepwiki.com/ChenneyChan/data-manager-system/1.3-workflow-management).

___

## Module Catalogue

Each test module is a WPF `UserControl` that is opened on demand from the main toolbar and hosted inside the `dockControl` docking panel.

|Module|Class|Namespace|Toolbar Label|Sub-page|
|---|---|---|---|---|
|Power Analyzer|`UCPowerAanlyzer`|`ABBDataManagerSystem.PowerAnalyzer`|产品特性测量|[2.1](https://deepwiki.com/ChenneyChan/data-manager-system/2.1-power-analyzer-module)|
|Temperature Rise Test|`TempTestPage`|`ABBDataManagerSystem.Pages`|温升试验测量|[2.2](https://deepwiki.com/ChenneyChan/data-manager-system/2.2-temperature-rise-test-module)|
|DC Resistance – 20W|`JinYuan20W`|`ABBDataManagerSystem.Pages`|线圈直流电阻测量(20W)|[2.3.1](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.1-jinyuan-20w)|
|DC Resistance – 20E|`JinYuan20E`|`ABBDataManagerSystem.Pages`|线圈直流电阻测量(20E)|[2.3.2](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.2-jinyuan-20e)|
|DC Resistance – 50E|`JinYuan50E`|`ABBDataManagerSystem.Pages`|线圈直流电阻测量(50E)|[2.3.3](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.3-jinyuan-50e)|
|Voltage Ratio & Connection Group|`JinYuanJYT_A`|`ABBDataManagerSystem.Pages`|电压比及联结组别测量(JYT-A)|[2.4](https://deepwiki.com/ChenneyChan/data-manager-system/2.4-voltage-ratio-and-connection-group-measurement)|

All six `UserControl` classes implement the `ICloseable` interface, which the application shell uses to perform deterministic cleanup when a dock panel is closed or the application exits.

Sources: [ABBDataManagerSystem/MainWindow.xaml44-55](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml#L44-L55) [ABBDataManagerSystem/MainWindow.xaml.cs60-114](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L60-L114)

___

## Module Loading

Modules are loaded by `MainWindow` using the generic `StartTabItem<T>` method. Each toolbar button click calls this method with the target `UserControl` type. If a dock panel with the same title already exists, it is activated instead of creating a duplicate.

**Module instantiation flow**

```
yesno (Power Analyzer)no (others)Toolbar Button ClickStartTabItem()Panel already
open?GetDockItemAndActive(title)PageDeviceSearch
(device search dialog)new UCPowerAanlyzer()new T()DockItemImpl
show in dockControl
```

The Power Analyzer module is the only one that shows a `PageDeviceSearch` device-connection dialog before instantiation.

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs352-390](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L352-L390) [ABBDataManagerSystem/MainWindow.xaml.cs60-114](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L60-L114)

___

All test modules share four structural patterns regardless of which device they control.

### 1\. `ICloseable` Lifecycle

Every module implements the `ICloseable` interface. `MainWindow.Window_Closing` iterates over all open dock panels and calls `Close()` on each before the application exits.

```
"EventManager""Collector / Timer""UserControl (ICloseable)""MainWindow""EventManager""Collector / Timer""UserControl (ICloseable)""MainWindow""Close()""Disconnect() / Stop()""Unsubscribe(eventName, handler)"
```

|Module|`Close()` cleans up|
|---|---|
|`UCPowerAanlyzer`|Stops `Timer1`, `OneSecTimer`; unsubscribes 3 events|
|`TempTestPage`|Sets `IsCollecting = false`; signals `ResetEvent`; unsubscribes 2 events|
|`JinYuan20W`|Disconnects `JinYuan20WCollector`; stops `TimerSecond`; unsubscribes 1 event|
|`JinYuanJYT_A`|Calls `Collector.Disconnect()`; unsubscribes 2 events|

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs127-158](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L127-L158) [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs441-454](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs#L441-L454) [ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs310-323](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs#L310-L323) [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs261-272](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs#L261-L272)

___

### 2\. `EventManager` Subscriptions

Modules communicate with the rest of the application through a singleton `EventManager` publish-subscribe bus. Each module subscribes during construction or first load and unsubscribes in `Close()`.

**Event subscriptions by module**

```
JinYuanJYT_AJinYuan20WTempTestPageUCPowerAanlyzerEvents PublishedEventManager.InstanceWorkflowSelectedPowerAnalyzerRatioAndStatusInfoTestingEnableStatusChangeRatioInputModeChangedWorkflowSelected
→ WorkflowEventHandlerRatioAndStatusInfo
→ RatioStatusEventHandlerRatioInputModeChanged
→ RatioInputModeChangedEventHandlerWorkflowSelected
→ WorkflowUpdateEventPowerAnalyzer
→ EventHandlerWorkflowSelected
→ WorkflowUpdateEventTestingEnableStatusChange
→ TestingEnableStatusEventHandlerWorkflowSelected
→ WorkflowEventHandlerTestingEnableStatusChange
→ TestingEnableStatusEventHandler
```

The `PowerAnalyzer` event is published by `UCPowerAanlyzer` with live measurement data and consumed by `TempTestPage` to display electrical parameters alongside temperature readings.

Sources: [ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs148-151](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs#L148-L151) [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs298-300](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs#L298-L300) [ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs72](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs#L72-L72) [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs47-49](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs#L47-L49)

___

### 3\. `WorkflowSelected` Integration

When the operator selects a workflow in the `WorkflowInfoView` dialog, `EventManager` fires the `WorkflowSelected` event. Every module has a handler that reads the active `WorkflowInfo` from `Configs.Configs.WorkflowInfo` and updates its own state.

Typical actions triggered by a workflow change:

|Module|Workflow-driven update|
|---|---|
|`UCPowerAanlyzer`|Updates VT/CT ratio dropdowns; adjusts rated current display|
|`TempTestPage`|Reloads `TempRiseCommonInfo` from the database|
|`JinYuan20W`|Rebuilds `cbTestPhase` items (two-winding vs. three-winding)|
|`JinYuanJYT_A`|Recalculates tapping voltages and `CalculatedRatio` for all `TappingVoltageRatioFields`; pre-fills high/low voltage connection type from `CONNSymbol`|

Sources: [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs459-568](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs#L459-L568) [ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs210-245](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs#L210-L245) [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs196-230](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs#L196-L230)

___

### 4\. Database Upload Flow

Each module collects test data into local model objects, then uploads to the database using the data bean layer (see [Data Models and Persistence](https://deepwiki.com/ChenneyChan/data-manager-system/4-data-models-and-persistence)). The upload is always guarded by `ControlUtils.CheckWorkflowBeforeUpload()`, which verifies that a valid workflow is active before writing.

**Generic upload flow**

```
no active workflowvalidUpload Button ClickControlUtils.CheckWorkflowBeforeUpload()Show error, abortBean.DeleteData(workflowId)
(clear existing records)Build list of bean objects
from UI / captured dataBean.BatchInsertData(list)
or Bean.WriteToDB()ControlUtils.ShowUploadTips(result)
```

**Upload beans used per module**

|Module|Data Bean(s)|
|---|---|
|`UCPowerAanlyzer`|`VoltageCurrentLossDataInfo`|
|`TempTestPage`|`TempRiseCommonInfo`, `CommonTempRiseTestRecordInfo`, `CommonTempRiseTestResistanceInfo`, `CommonTempRiseCoolResistanceInfo`|
|`JinYuan20W` / `20E` / `50E`|`CommonTempRiseTestResistanceInfo`, `CommonTempRiseCoolResistanceInfo`|
|`JinYuanJYT_A`|`VoltageRatioInfo`|

Sources: [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs641-671](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs#L641-L671) [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs197-230](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs#L197-L230)

___

## Architecture Overview

The diagram below maps each module to its primary classes, the collector it depends on, and the data bean it writes.

**Module-to-code-entity map**

```
Data BeansDevice Communication LayerTest Modules (UserControls)MainWindow.xaml.csMainWindow
StartTabItem()UCPowerAanlyzer
PowerAnalyzer/TempTestPage
Pages/JinYuan20W
Pages/JinYuan20E
Pages/JinYuan50E
Pages/JinYuanJYT_A
Pages/Yokogawa WT1800
Connection (SCPI)TempModbusCollectorJinYuan20WCollectorJinYuan20ECollectorJinYuan50ECollectorV1JinYuanJYTACollectorVoltageCurrentLossDataInfoTempRiseCommonInfo
CommonTempRiseTestRecordInfoCommonTempRiseTestResistanceInfo
CommonTempRiseCoolResistanceInfoVoltageRatioInfo
```

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs60-114](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L60-L114) [ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs33-188](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/PowerAnalyzer/UCPowerAanlyzer.xaml.cs#L33-L188) [ABBDataManagerSystem/Pages/TempTestPage.xaml.cs110-156](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempTestPage.xaml.cs#L110-L156) [ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs16-74](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuan20W.xaml.cs#L16-L74) [ABBDataManagerSystem/Pages/JinYuanJYT\_A.xaml.cs17-51](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/JinYuanJYT_A.xaml.cs#L17-L51)

___

## Sub-page Index

|Section|Title|Key Class|
|---|---|---|
|[2.1](https://deepwiki.com/ChenneyChan/data-manager-system/2.1-power-analyzer-module)|Power Analyzer Module|`UCPowerAanlyzer`|
|[2.2](https://deepwiki.com/ChenneyChan/data-manager-system/2.2-temperature-rise-test-module)|Temperature Rise Test Module|`TempTestPage`|
|[2.3](https://deepwiki.com/ChenneyChan/data-manager-system/2.3-dc-resistance-measurement)|DC Resistance Measurement (overview)|—|
|[2.3.1](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.1-jinyuan-20w)|JinYuan 20W|`JinYuan20W`|
|[2.3.2](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.2-jinyuan-20e)|JinYuan 20E|`JinYuan20E`|
|[2.3.3](https://deepwiki.com/ChenneyChan/data-manager-system/2.3.3-jinyuan-50e)|JinYuan 50E|`JinYuan50E`|
|[2.4](https://deepwiki.com/ChenneyChan/data-manager-system/2.4-voltage-ratio-and-connection-group-measurement)|Voltage Ratio and Connection Group|`JinYuanJYT_A`|
