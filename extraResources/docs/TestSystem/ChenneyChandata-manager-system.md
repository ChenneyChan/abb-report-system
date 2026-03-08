---
created: 2026-03-08T18:38:15 (UTC +08:00)
tags: [ChenneyChan/data-manager-system,ChenneyChan,data-manager-system,documentation,wiki,codebase,AI documentation,Devin,Overview]
source: https://deepwiki.com/ChenneyChan/data-manager-system/1-overview
author: DeepWiki
---

# ChenneyChan/data-manager-system

> ## Excerpt
> This page describes the purpose, architecture, and major subsystems of the ABBDataManagerSystem repository. It covers the top-level structure of the application, the technology stack, how the main mod

---
Relevant source files

-   [ABBDataManagerSystem/ABBDataManagerSystem.csproj](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj)
-   [ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs)
-   [ABBDataManagerSystem/Configs/Configs.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Configs/Configs.cs)
-   [ABBDataManagerSystem/MainWindow.xaml](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml)
-   [ABBDataManagerSystem/MainWindow.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs)

This page describes the purpose, architecture, and major subsystems of the **ABBDataManagerSystem** repository. It covers the top-level structure of the application, the technology stack, how the main modules relate to each other, and how data flows through the system. For detailed documentation of any individual subsystem, see the child pages linked throughout this document.

___

## Purpose

ABBDataManagerSystem (assembly name: `信息化数据采集系统`, "Informationized Data Acquisition System") is a Windows desktop application built for conducting and recording electrical tests on power transformers at ABB. It integrates with several physical measurement instruments over serial (RS-485/RS-232) and Ethernet connections, collects measurement data, and persists results to a MySQL database keyed by a _workflow ID_ (工作令).

The system is not a report generator or analysis tool — it is a real-time data acquisition front-end. Report generation and downstream analysis are handled separately.

___

## Technology Stack

|Dependency|Version|Role|
|---|---|---|
|.NET 6.0 Windows / WPF|6.0|Application runtime and UI framework|
|HandyControl|3.5.1|Extended WPF controls (TabControl, ScrollViewer, etc.)|
|DevZest.WpfDocking|3.0.0|Dockable panel layout for test module pages|
|MySql.Data|8.3.0|MySQL database connectivity|
|NLog|5.2.8|Structured application logging|
|NModbus4|2.1.0|Modbus RTU/TCP protocol (temperature acquisition)|
|OxyPlot.Wpf|2.1.2|Real-time temperature charts|
|NPOI|2.7.0|Excel/CSV export|
|System.IO.Ports|8.0.0|Serial port communication|
|TmctlAPINet.dll|(bundled)|Yokogawa WT1800 power analyzer GPIB/USB API|

Sources: [ABBDataManagerSystem/ABBDataManagerSystem.csproj1-94](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj#L1-L94)

___

## Top-Level Project Structure

The solution contains two projects:

-   **ABBDataManagerSystem** — the main WPF application.
-   **ConsoleAppDemo** — a standalone diagnostic/protocol testing console. See page [6](https://deepwiki.com/ChenneyChan/data-manager-system/6-console-demo-application) for details.

Within the main project, code is organized into the following namespaces/folders:

|Folder|Namespace|Contents|
|---|---|---|
|`Pages/`|`ABBDataManagerSystem.Pages`|Test module UserControls and Windows|
|`PowerAnalyzer/`|`ABBDataManagerSystem.PowerAnalyzer`|Power analyzer module and harmonic display|
|`Connector/`|`ABBDataManagerSystem.Connector`|Device communication classes|
|`Bean/Base/`|`ABBDataManagerSystem.Bean.Base`|Data model classes with DB persistence|
|`Database/`|`ABBDataManagerSystem.Database`|`DBConnector`, `SQLConnection`, `SQLCommond`|
|`Configs/`|`ABBDataManagerSystem.Configs`|`Configs` static class and INI persistence|
|`Tools/`|`ABBDataManagerSystem.Tools`|`Utils`, `EventManager`, `Log`, `ControlUtils`|

___

## Subsystem Map

The diagram below maps the major named subsystems to their primary code entities.

**Subsystem to Code Entity Map**

```
PersistenceData ModelsDevice CommunicationTest ModulesWorkflow ManagementApplication ShellMainWindow
(MainWindow.xaml.cs)WorkflowDetail
(Pages/WorkflowDetail)WindowSettings
(Pages/WindowSettings)Configs
(Configs/Configs.cs)WorkflowInfoView
(paginated search)WorkflowInfo
(Bean/Base/WorkflowInfo.cs)EventManager
(Tools/EventManager.cs)UCPowerAanlyzer
(PowerAnalyzer/)TempTestPage
(Pages/TempTestPage)JinYuan20W
(Pages/JinYuan20W)JinYuan20E
(Pages/JinYuan20E)JinYuan50E
(Pages/JinYuan50E)JinYuanJYT_A
(Pages/JinYuanJYT_A)JinYuan20WCollectorJinYuan20ECollectorJinYuan50ECollectorV1JinYuanJYTACollectorModbusClientSerialPortConnectorVoltageCurrentLossDataInfoTempRiseCommonInfoDCResistanceInfoVoltageRatioDeviationInfoMySQL Database
(DBConnector)
```

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs1-634](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L1-L634) [ABBDataManagerSystem/Configs/Configs.cs1-327](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Configs/Configs.cs#L1-L327)

___

## Application Entry Point

The application starts at `MainWindow` ([ABBDataManagerSystem/MainWindow.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs)). On construction it:

1.  Calls `Configs.LoadFromFile()` to read all INI settings.
2.  Subscribes to the `"WorkflowSelected"` event via `EventManager.Instance`.
3.  Displays the active workflow ID in `tbCurrentWorkflow`.

On the `Loaded` event ([ABBDataManagerSystem/MainWindow.xaml.cs40-47](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L40-L47)):

-   The debug dock panel (`dockBottom`) is closed unless verbose debug is enabled.
-   `UpdateWorkflow()` fetches the current `WorkflowInfo` from the database in a background task.
-   `StartBroadCastWorkflowInfo()` begins a UDP broadcast loop on port `8844`.
-   `StartListeningRatio()` begins listening on UDP port `8855` for CT/VT ratio and enable-status packets.
-   `WorkflowDetail` is loaded as the default docked tab.

The window title is `"信息化试验系统"` (Informationized Test System).

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs27-47](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L27-L47) [ABBDataManagerSystem/MainWindow.xaml10](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml#L10-L10)

___

## Navigation and Module Loading

All test module pages are `UserControl` subclasses loaded into dockable panels via the generic `StartTabItem<T>` method:

[ABBDataManagerSystem/MainWindow.xaml.cs352-390](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L352-L390)

Each call to `StartTabItem<T>` checks whether a panel with that title already exists (avoiding duplicates), then wraps a new instance of `T` in a `HandyControl.Controls.ScrollViewer` and adds it as a `DockItemImpl` at `DockPosition.Document`.

**Module Launch Points**

|Toolbar Button|Handler|UserControl Loaded|
|---|---|---|
|产品特性测量|`PowerAnalyzeTest_Click`|`UCPowerAanlyzer`|
|温升试验测量|`TemperatureTest_Click`|`TempTestPage`|
|线圈直流电阻测量(20W)|`JnYuan20WTest_Click`|`JinYuan20W`|
|线圈直流电阻测量(20E)|`JnYuan20ETest_Click`|`JinYuan20E`|
|线圈直流电阻测量(50E)|`JnYuan50ETest_Click`|`JinYuan50E`|
|电压比及联结组别测量(JYT-A)|`JinYuanJYT_A_Click`|`JinYuanJYT_A`|
|试品信息选择导入|`btShowWorkflowView_Click`|`WorkflowInfoView` (dialog)|

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs59-125](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L59-L125) [ABBDataManagerSystem/MainWindow.xaml44-58](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml#L44-L58)

___

## Configuration

All runtime configuration is stored in a Windows INI file at `%USERPROFILE%\ABBReportSystemConfig.ini` (resolved via `Utils.GetUserPath()`). The `Configs` static class ([ABBDataManagerSystem/Configs/Configs.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Configs/Configs.cs)) owns all settings and provides `LoadFromFile()` / `SaveToFile()` methods backed by `kernel32.dll` INI APIs.

**INI Sections**

|INI Section|Key Settings|
|---|---|
|`Database`|`Host`, `Port`, `Username`, `Password`, `DatabaseName`|
|`PowerAnalyzer`|`VT`, `CT`, `cbVT`, `cbCT`|
|`Temperature`|`SerialPort`, `IPAddress`, `SelectedSlots`, `Interval`, winding/env channel assignments|
|`JinYuan20W`|`SerialPort`, `BoundRate`|
|`JinYuan20E`|`SerialPort`, `BoundRate`, `Current`|
|`JinYuan50E`|`SerialPort`, `BoundRate`, `Current`|
|`JinYuanJYTA`|`SerialPort`, `BoundRate`|
|`PartialDischargeSerial`|`SerialPort`, `SerialBoudRate`, `Interval`|
|`Common`|`WorkStationNo`, `WorkflowID`, `IsEnableVerboseDebug`|

For detailed documentation of configuration and settings UI, see page [1.2](https://deepwiki.com/ChenneyChan/data-manager-system/1.2-configuration-and-settings).

Sources: [ABBDataManagerSystem/Configs/Configs.cs106-323](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Configs/Configs.cs#L106-L323)

___

## Workflow System

A _workflow_ (工作令) is the central organizing concept. Each test session is associated with a `WorkflowInfo` record that describes the transformer under test (rated power, voltages, currents, connection symbol, impedance, etc.). All measurement records written to the database include the workflow ID as a foreign key.

**Workflow Data Flow**

```
Test ModuleConfigsEventManagerWorkflowInfo (DB)WorkflowInfoViewUserTest ModuleConfigsEventManagerWorkflowInfo (DB)WorkflowInfoViewUser"Open workflow search dialog""WorkflowInfo.FillDataTable() with pagination/blur-search""List of WorkflowInfo rows""Select a workflow""Configs.WorkflowID = selected ID""EventManager.TriggerEvent(\"WorkflowSelected\")""Subscriber callback fires""Reads Configs.WorkflowInfo for test parameters"
```

For detailed workflow documentation, see page [1.3](https://deepwiki.com/ChenneyChan/data-manager-system/1.3-workflow-management).

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs465-484](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L465-L484)

___

## Inter-Module Communication

`EventManager` (a singleton in `Tools/`) implements an application-wide publish-subscribe bus. Key events used across modules:

|Event Name|Publisher|Subscribers|
|---|---|---|
|`"WorkflowSelected"`|`WorkflowInfoView`|`MainWindow`, all test modules|
|`"RatioAndStatusInfo"`|`MainWindow` (UDP listener)|`UCPowerAanlyzer`|
|`"TestingEnableStatusChange"`|`MainWindow` (UDP listener)|Test modules|
|Power measurement events|`UCPowerAanlyzer`|`TempTestPage`|

For detailed utility documentation, see page [5.1](https://deepwiki.com/ChenneyChan/data-manager-system/5.1-utility-classes).

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs30-31](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L30-L31) [ABBDataManagerSystem/MainWindow.xaml.cs614-620](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L614-L620)

___

## UDP Communication

The application uses two UDP channels at the `MainWindow` level:

|Port|Direction|Purpose|
|---|---|---|
|`8844`|Outbound (broadcast)|Broadcasts active `WorkflowInfo` fields every 2 seconds as big-endian floats + ASCII strings|
|`8855`|Inbound (listen)|Receives CT/VT ratio values and `IsEnableTesting` enable flag|

The broadcast on port `8844` encodes `RatedPower`, `RatedVoltageHv`, `RatedVoltageLv`, `RatedVoltageYv`, `RatedCurrentHv`, `Frequency`, `ImpedanceS`, the workflow ID string, and the connection symbol string. The `ConsoleAppDemo` project contains matching decode logic. See page [6](https://deepwiki.com/ChenneyChan/data-manager-system/6-console-demo-application).

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs487-560](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L487-L560) [ABBDataManagerSystem/MainWindow.xaml.cs568-633](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L568-L633)

___

## Application Shutdown

On `Window_Closing`, `MainWindow` iterates all open tab items and dock items, calls `ICloseable.Close()` on any content that implements `ICloseable`, saves configuration via `Configs.SaveToFile()`, unsubscribes from `EventManager`, and stops the UDP listener.

On `Window_Closed`, `EventManager.Instance.Stop()` is called to terminate the event dispatch thread.

[ABBDataManagerSystem/MainWindow.xaml.cs127-163](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L127-L163)

Sources: [ABBDataManagerSystem/MainWindow.xaml.cs127-163](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/MainWindow.xaml.cs#L127-L163)

___

## Child Pages

The following pages provide detailed documentation for each subsystem:

|Page|Title|Summary|
|---|---|---|
|[1.1](https://deepwiki.com/ChenneyChan/data-manager-system/1.1-application-shell)|Application Shell|`MainWindow` layout, `StartTabItem`, `ICloseable`, dock panel details|
|[1.2](https://deepwiki.com/ChenneyChan/data-manager-system/1.2-configuration-and-settings)|Configuration and Settings|`Configs` static class, INI persistence, `WindowSettings` UI|
|[1.3](https://deepwiki.com/ChenneyChan/data-manager-system/1.3-workflow-management)|Workflow Management|`WorkflowInfo`, `WorkflowInfoView`, `WorkflowDetail`, event propagation|
|[2](https://deepwiki.com/ChenneyChan/data-manager-system/2-test-modules)|Test Modules|Overview of all four test categories|
|[2.1](https://deepwiki.com/ChenneyChan/data-manager-system/2.1-power-analyzer-module)|Power Analyzer Module|`UCPowerAanlyzer`, Yokogawa WT1800, SCPI, UDP broadcast|
|[2.2](https://deepwiki.com/ChenneyChan/data-manager-system/2.2-temperature-rise-test-module)|Temperature Rise Test Module|`TempTestPage`, Modbus, OxyPlot, CSV export|
|[2.3](https://deepwiki.com/ChenneyChan/data-manager-system/2.3-dc-resistance-measurement)|DC Resistance Measurement|JinYuan 20W/20E/50E overview|
|[2.4](https://deepwiki.com/ChenneyChan/data-manager-system/2.4-voltage-ratio-and-connection-group-measurement)|Voltage Ratio Measurement|`JinYuanJYT_A`, JYT-A device|
|[3](https://deepwiki.com/ChenneyChan/data-manager-system/3-device-communication-layer)|Device Communication Layer|Collector classes, serial protocol, polling loop|
|[4](https://deepwiki.com/ChenneyChan/data-manager-system/4-data-models-and-persistence)|Data Models and Persistence|Bean classes, `DBConnector`, CRUD patterns|
|[5](https://deepwiki.com/ChenneyChan/data-manager-system/5-shared-utilities-and-ui-components)|Shared Utilities and UI Components|`Utils`, `EventManager`, reusable controls|
|[6](https://deepwiki.com/ChenneyChan/data-manager-system/6-console-demo-application)|Console Demo Application|`ConsoleAppDemo`, UDP decode, protocol testing|
