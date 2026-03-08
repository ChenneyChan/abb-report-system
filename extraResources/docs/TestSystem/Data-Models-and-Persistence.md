---
created: 2026-03-08T18:38:33 (UTC +08:00)
tags: [ChenneyChan/data-manager-system,ChenneyChan,data-manager-system,documentation,wiki,codebase,AI documentation,Devin,Data Models and Persistence]
source: https://deepwiki.com/ChenneyChan/data-manager-system/4-data-models-and-persistence
author: DeepWiki
---

# Data Models and Persistence |

> ## Excerpt
> This page documents the `Bean/Base` data model layer and the `Database/DBConnector` abstraction that underlies all database reads and writes in ABBDataManagerSystem. It covers:

- The `DBConnector` cl

---
Relevant source files

-   [ABBDataManagerSystem/ABBDataManagerSystem.csproj](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj)
-   [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs)
-   [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs)
-   [ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs)
-   [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs)
-   [ABBDataManagerSystem/Database/DBConnector.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs)
-   [ABBDataManagerSystem/Pages/TempRiseResistanceDialog.xaml](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempRiseResistanceDialog.xaml)
-   [ABBDataManagerSystem/Pages/TempRiseResistanceDialog.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/TempRiseResistanceDialog.xaml.cs)
-   [ABBDataManagerSystem/Pages/WorkflowInfoView.xaml](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/WorkflowInfoView.xaml)
-   [ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs)

## Purpose and Scope

This page documents the `Bean/Base` data model layer and the `Database/DBConnector` abstraction that underlies all database reads and writes in ABBDataManagerSystem. It covers:

-   The `DBConnector` class and how connection strings are resolved
-   The naming conventions and structural patterns shared across all bean classes
-   The standard CRUD methods (`WriteToDB`, `ReadFromDB`, `UpdateData`, `DeleteData`)
-   The `BatchInsertData` transaction pattern
-   The `FillDataTable` / `GetTotalCount` pagination pattern
-   The `FieldComments` dictionary convention for UI labeling

Individual bean classes are documented in detail in sub-pages: see [Workflow Data Model](https://deepwiki.com/ChenneyChan/data-manager-system/4.1-workflow-data-model), [Temperature Rise Data Models](https://deepwiki.com/ChenneyChan/data-manager-system/4.2-temperature-rise-data-models), and [Power and Voltage Measurement Data Models](https://deepwiki.com/ChenneyChan/data-manager-system/4.3-power-and-voltage-measurement-data-models). For how bean data flows into the UI, see [Workflow Management](https://deepwiki.com/ChenneyChan/data-manager-system/1.3-workflow-management) and [Test Modules](https://deepwiki.com/ChenneyChan/data-manager-system/2-test-modules).

___

## Database Abstraction Layer

All database operations route through `DBConnector` ([ABBDataManagerSystem/Database/DBConnector.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs)). Rather than hard-coding MySQL types throughout the codebase, the project uses a set of aliased type names (`SQLConnection`, `SQLCommond`, `SQLDataReader`, `SQLDataAdapter`, `SQLTransaction`) that map onto the underlying MySQL driver (`MySql.Data`).

**Connection string resolution** is centralized in `DBConnector.GetConnectionString()` [ABBDataManagerSystem/Database/DBConnector.cs15-23](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs#L15-L23) It checks the `USING_SQLITE` static flag; if `false` (the normal runtime mode), it assembles a MySQL connection string from the `Configs` class fields: `Host`, `Username`, `DatabaseName`, `Port`, and `Password`. An SQLite path is retained as a fallback but is not used in production.

**Generic query helper** `DBConnector.QueryFromDB<T>()` [ABBDataManagerSystem/Database/DBConnector.cs40-71](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs#L40-L71) accepts a raw SQL string and a `ParseDBRow<T>` delegate, opens a connection, iterates over the `SQLDataReader`, and returns a `List<T>`. Each bean class provides its own `ParseDBRow<T>` lambda that reads column values by name. `null` entries are skipped.

**Connection test** `DBConnector.TryDbConnect()` [ABBDataManagerSystem/Database/DBConnector.cs73-107](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs#L73-L107) is used by the settings UI to validate credentials before saving them.

**Diagram: DBConnector and bean dependencies**

```
read bycreatesused byproducesGetConnectionString()GetConnectionString()GetConnectionString()GetConnectionString()GetConnectionString()Configs
(Host, Port, Username,
Password, DatabaseName)DBConnector
GetConnectionString()
GetConnection()
QueryFromDB<T>()SQLConnection
(MySql alias)SQLCommond
(MySql alias)SQLDataReader
(MySql alias)WorkflowInfoCommonTempRiseTestInfoTempRiseCommonInfoCommonTempRiseTestResistanceInfoVoltageCurrentLossDataInfo
PartialDischargeInfo
DCResistanceInfo
...
```

Sources: [ABBDataManagerSystem/Database/DBConnector.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs)

___

## Bean Class Inventory

All bean classes live under `Bean/Base/` and are explicitly included in the project's `<Compile Include="..."/>` items [ABBDataManagerSystem/ABBDataManagerSystem.csproj27-36](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj#L27-L36) The helper `BeanUtils.cs` holds the `CheckIsKeyField` delegate type used across the layer.

|Class|Table Name (`TABLE_NAME`)|Primary Role|
|---|---|---|
|`WorkflowInfo`|`workflow`|Transformer job / workflow specification|
|`CommonTempRiseTestInfo`|`commonTempRiseConfigRecord`|Temperature rise test session record|
|`TempRiseCommonInfo`|`tempRiseCommonInfo`|Per-test voltage, current, and correction factors|
|`CommonTempRiseTestResistanceInfo`|`commonTempRiseTestResistance`|Individual HV/LV resistance readings during temp rise|
|`CommonTempRiseCoolResistanceInfo`|`commonTempRiseCoolResistance`|Cooling resistance measurements|
|`CommonTempRiseTestRecordInfo`|_(see [4.2](https://deepwiki.com/ChenneyChan/data-manager-system/4.2-temperature-rise-data-models))_|Tabular temperature channel records|
|`VoltageCurrentLossDataInfo`|_(see [4.3](https://deepwiki.com/ChenneyChan/data-manager-system/4.3-power-and-voltage-measurement-data-models))_|No-load, load, and sense power measurements|
|`VoltageRatioRecord`|_(see [4.3](https://deepwiki.com/ChenneyChan/data-manager-system/4.3-power-and-voltage-measurement-data-models))_|Voltage ratio deviation results|
|`DCResistanceInfo`|_(see [2.3](https://deepwiki.com/ChenneyChan/data-manager-system/2.3-dc-resistance-measurement))_|DC resistance measurement records|
|`PartialDischargeInfo`|_(see [4.3](https://deepwiki.com/ChenneyChan/data-manager-system/4.3-power-and-voltage-measurement-data-models))_|Partial discharge test records|

Sources: [ABBDataManagerSystem/ABBDataManagerSystem.csproj27-36](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj#L27-L36)

___

## Structural Conventions

Every bean class follows the same structural conventions. Understanding these makes navigating any individual bean predictable.

### `TABLE_NAME`

Each class declares a `public static string TABLE_NAME` whose value matches the MySQL table name exactly. All SQL strings in the class reference this field rather than the literal table name. Example from `WorkflowInfo` [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs8](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L8-L8):

```
TABLE_NAME = "workflow"
```

### `FieldComments`

A `public static Dictionary<string, string> FieldComments` maps each C# field name (as it appears in the class) to its Chinese-language UI label. This dictionary is consumed by `WorkflowInfoView` [ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs43-53](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs#L43-L53) to rename DataGrid columns before display, and by the `WorkflowDetail` page for form labels.

Example entries from `WorkflowInfo` [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs93-173](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L93-L173):

|Key|Chinese Label|
|---|---|
|`ID`|工作令编号|
|`RatedPower`|额定容量|
|`RatedVoltageHv`|高压侧额定电压|
|`CONNSymbol`|联结组别|
|`TappingVoltages`|分接电压|

Fields that are intentionally hidden from the UI are commented out of `FieldComments` rather than removed from the class. The `WorkflowInfoView` hides any DataGrid column whose header key does not appear in `FieldComments`.

### `KeyField` and `GetCheckIsKeyFieldDelegate`

Some classes expose `public static string KeyField` (e.g. `"WorkflowId"` in `WorkflowInfo`) and a `GetCheckIsKeyFieldDelegate()` factory that returns a `CheckIsKeyField` delegate. The delegate returns `true` for the field that acts as the primary key. This is used by `BeanUtils` for generic column-filtering logic.

Sources: [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs175-502](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L175-L502) [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs141-148](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs#L141-L148) [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs78-85](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs#L78-L85)

___

## Standard CRUD Patterns

**Diagram: CRUD method patterns across all bean classes**

```
Bean Static MethodsBean Instance Methodsopensopensopensvia DBConnector.QueryFromDBopensvia SQLDataAdapter.Fillopensopens + SQLTransactionWriteToDB()
INSERT INTO table_nameUpdateData()
UPDATE table_name SET ... WHERE PKInsertDB()
alternate insert name
(TempRiseCommonInfo)ReadFromDB(filters)
SELECT * FROM table_name
returns List<T>DeleteData(id)
DELETE FROM table_name WHERE PKFillDataTable(dt, pageSize, page, filterId)
SELECT * ... LIMIT ... OFFSET ...GetTotalCount(filterId)
SELECT count(*) FROM table_nameBatchInsertData(List<T>)
Transaction-wrapped bulk INSERTSQLConnection
+ SQLCommond
```

### `WriteToDB` / `InsertDB`

Instance method. Opens a fresh `SQLConnection`, constructs a parameterized `INSERT INTO` command using `SQLCommond`, binds all instance fields via `command.Parameters.AddWithValue`, executes with `ExecuteNonQuery`, and returns `count > 0`. See `WorkflowInfo.WriteToDB` [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs177-219](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L177-L219) and `CommonTempRiseTestInfo.WriteToDB` [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs40-66](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs#L40-L66)

### `ReadFromDB`

Static method. Delegates to `DBConnector.QueryFromDB<T>()` [ABBDataManagerSystem/Database/DBConnector.cs40-71](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs#L40-L71) with a SQL string assembled from optional filter parameters (workflow ID, test phase, cooling mode, etc.). The `ParseDBRow<T>` lambda reads each column defensively using `reader.IsDBNull(column)` checks before calling typed getters such as `GetString`, `GetInt32`, `GetFloat`, `GetBoolean`, or `GetDateTime`. Null-guarded fields are mapped to C# nullable types or empty strings.

Example from `WorkflowInfo.ReadFromDB` [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs288-391](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L288-L391)

### `UpdateData`

Instance method. Uses a parameterized `UPDATE ... SET ... WHERE ID = @ID` statement and the same `SQLConnection` / `SQLCommond` pattern. Some beans have a focused variant (e.g., `WorkflowInfo.UpdateTempRiseFields` [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs264-286](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L264-L286)) that updates only a subset of columns.

### `DeleteData`

Static method. Accepts a primary key value (and sometimes an optional secondary filter, as in `CommonTempRiseTestResistanceInfo.DeleteData` which accepts an optional `VoltageType` [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs57-76](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs#L57-L76)). Builds a `DELETE FROM ... WHERE` command and returns `count > 0`.

Sources: [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs) [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestInfo.cs) [ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/TempRiseCommonInfo.cs) [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs)

___

`WorkflowInfo` exposes two methods that together power the paginated `WorkflowInfoView` window (see [Workflow Management](https://deepwiki.com/ChenneyChan/data-manager-system/1.3-workflow-management)):

**`FillDataTable(DataTable dt, int pageSize, int page, string? filterId, bool? blurSearch)`** [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs393-422](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L393-L422)

Fills an existing `DataTable` using a `SQLDataAdapter`. The SQL query appends `LIMIT {pageSize} OFFSET {pageSize * page}`. Blur-search mode uses a `LIKE '%filterId%'` predicate; exact-search uses `= 'filterId'`. The `DataTable` is bound directly to a WPF `DataGrid.ItemsSource` as a `DataView`.

**`GetTotalCount(string? filterId, bool? blurSearch)`** [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs424-454](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L424-L454)

Executes `SELECT count(*) FROM workflow [WHERE ...]` and returns the integer count. The caller (`WorkflowInfoView`) uses this to compute `PageCount = ceil(TotalCount / CountPerPage)` and to enable or disable the navigation buttons.

**Diagram: Pagination data flow**

```
"MySQL (workflow table)""WorkflowInfo (static)""WorkflowInfoView""MySQL (workflow table)""WorkflowInfo (static)""WorkflowInfoView""GetTotalCount(Filter, blurSearch=true)""SELECT count(*) FROM workflow [WHERE ID LIKE ...]""integer count""TotalCount""PageCount = ceil(TotalCount / CountPerPage)""FillDataTable(dt, CountPerPage, CurrentPage, Filter, true)""SELECT * FROM workflow [WHERE ...] ORDER BY ID LIMIT N OFFSET M""rows via SQLDataAdapter""DataTable dt filled""dataGrid.ItemsSource = dt.AsDataView()""rename columns via FieldComments"
```

Sources: [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs393-454](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L393-L454) [ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs31-57](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Pages/WorkflowInfoView.xaml.cs#L31-L57)

___

## `BatchInsertData` — Transaction-Wrapped Bulk Insert

For high-volume writes (e.g., saving a full set of resistance readings acquired during a temperature rise test), `CommonTempRiseTestResistanceInfo` provides `BatchInsertData(List<CommonTempRiseTestResistanceInfo> dataRows)` [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs87-139](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs#L87-L139)

The pattern:

1.  Opens a `SQLConnection`.
2.  Starts a `SQLTransaction` via `connection.BeginTransaction()`.
3.  Creates a single `SQLCommond` with typed `MySqlDbType` parameters pre-declared (avoiding repeated allocation per row).
4.  Iterates over the list, setting parameter values and calling `ExecuteNonQuery()` for each row.
5.  Calls `transaction.Commit()` after the loop completes.

All rows either succeed together or the transaction is rolled back (rollback code exists but is currently commented out). This is the standard pattern used for any multi-row insert operation in the codebase.

Sources: [ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs87-139](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/CommonTempRiseTestResistanceInfo.cs#L87-L139)

___

## `Clone` Utility Method

`WorkflowInfo` provides a static `Clone(WorkflowInfo src, WorkflowInfo dst)` method [ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs468-493](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Bean/Base/WorkflowInfo.cs#L468-L493) It performs a field-by-field shallow copy between two instances. This is used when a local in-memory copy needs to be made without triggering a database write.

___

## Technology Stack

|Concern|Library / Component|
|---|---|
|MySQL driver|`MySql.Data` 8.3.0 (NuGet)|
|Type aliases (`SQLConnection`, etc.)|Project-level using aliases wrapping MySQL types|
|SQLite support|Static `DBConnector.USING_SQLITE` flag; not active in production|
|Bulk insert transactions|`MySql.Data.MySqlClient.MySqlTransaction` via `SQLTransaction` alias|

Sources: [ABBDataManagerSystem/ABBDataManagerSystem.csproj47](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/ABBDataManagerSystem.csproj#L47-L47) [ABBDataManagerSystem/Database/DBConnector.cs1-23](https://github.com/ChenneyChan/data-manager-system/blob/0c9cf067/ABBDataManagerSystem/Database/DBConnector.cs#L1-L23)
