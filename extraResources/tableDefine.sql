-- SET NAMES GBK;
-- 1）设置客户端的字符集。
set character_set_client=utf8;
-- 2）设置连接器的字符集。
set character_set_connection=utf8;
-- 3）设置返回结果的字符集。
set character_set_results=utf8;

DROP DATABASE IF EXISTS testing_reports;

CREATE DATABASE IF NOT EXISTS testing_reports
    DEFAULT CHARACTER SET utf8;
    /* DEFAULT COLLATE utf8_chinese_ci; */

USE testing_reports;

CREATE TABLE IF NOT EXISTS `Workflow` (
 ID VARCHAR(16) NOT NULL COMMENT '工作令编号',
 WorkflowType VARCHAR(28) COMMENT '工作令类型',
 RatedPower INT COMMENT '额定容量',
 RatedPower1 INT COMMENT '额定容量1',
 RatedPower2 INT COMMENT '额定容量2',
 RatedVoltageHv INT COMMENT '高压侧额定电压',
 RatedVoltageLv INT COMMENT '低压侧额定电压',
 RatedVoltageYv INT COMMENT '低压侧额定电压2',
 RatedCurrentHv DOUBLE COMMENT '高压侧额定电流',
 RatedCurrentLv DOUBLE COMMENT '低压侧额定电流',
 RatedCurrentYv DOUBLE COMMENT '低压侧额定电流2',
 No VARCHAR(32) COMMENT '图号',
 Date VARCHAR(32) COMMENT '试验日期',
 CAL VARCHAR(32) COMMENT '计算单号',
 Type VARCHAR(32) COMMENT '型号',
 Phase INT COMMENT '相数',
 Frequency DOUBLE COMMENT '频率',
 CONNSymbol VARCHAR(32) COMMENT '联结组别',
 CoolingType VARCHAR(32) COMMENT '冷却方式',
 Location VARCHAR(32) COMMENT '使用条件',
 InsulationLevel VARCHAR(32) COMMENT '绝缘水平',
 InsulationClass VARCHAR(4) COMMENT '绝缘等级',
 CoreTempRise DOUBLE COMMENT '铁芯温升(K)',
 HWTempRise DOUBLE COMMENT '高压线圈温升(K)',
 LWTempRise DOUBLE COMMENT '低压线圈温升(K)',
 YWTempRise DOUBLE COMMENT '低压线圈温升2(K)',
 SoundLevel VARCHAR(12) COMMENT '变压器噪声(dB)',
 PartialDischarge VARCHAR(20) COMMENT '局放(pc)',
 TecnicalStandard VARCHAR(64) COMMENT '参考标准',
 ResistanceAO DOUBLE COMMENT 'AO结构电阻',
 ResistanceBO DOUBLE COMMENT 'BO结构电阻',
 ResistanceCO DOUBLE COMMENT 'CO结构电阻',
 ResistanceAO2 DOUBLE COMMENT 'AO结构电阻2',
 ResistanceBO2 DOUBLE COMMENT 'BO结构电阻2',
 ResistanceCO2 DOUBLE COMMENT 'CO结构电阻2',
 Operator VARCHAR(16) COMMENT '操作员',
 ProtectionDegree VARCHAR(20) COMMENT   '防护等级',
 FirstOrderNo VARCHAR(20) COMMENT   '图号的首次工作令',
 ResistanceHW DOUBLE COMMENT   '75°时高压线圈电阻',
 ResistanceLW DOUBLE COMMENT   '75°时低压线圈电阻',
 ResistanceYW DOUBLE COMMENT   '75°时低压线圈电阻2',
 LoadLosses75S VARCHAR(20) COMMENT   '负载损耗75°标准值',
 LoadLosses75D VARCHAR(20) COMMENT   '负载损耗75°设计值',
 LoadLosses145S VARCHAR(20) COMMENT   '负载损耗145°标准值',
 LoadLosses145D VARCHAR(20) COMMENT   '负载损耗145°设计值',
 NoLoadLossesS VARCHAR(20) COMMENT   '空载损耗标准值',
 NoLoadLossesD VARCHAR(20) COMMENT   '空载损耗设计值',
 TotalLosses75S VARCHAR(20) COMMENT   '总损耗75°标准值',
 TotalLosses75D VARCHAR(20) COMMENT   '总损耗75°设计值',
 TotalLosses145S VARCHAR(20) COMMENT   '总损耗145°标准值',
 TotalLosses145D VARCHAR(20) COMMENT   '总损耗145°设计值',
 ImpedanceS VARCHAR(20) COMMENT   '阻抗标准值',
 ImpedanceD VARCHAR(20) COMMENT   '阻抗设计值',
 ImpedanceYS VARCHAR(20) COMMENT   '阻抗设计值2',
 NoLoadCurrentS VARCHAR(20) COMMENT   '空载电流标准值(%)',
 NoLoadCurrentD VARCHAR(20) COMMENT   '空载电流设计值(%)',
 RatedVoltageInterval VARCHAR(26) COMMENT '分接',
 Remark VARCHAR(128) COMMENT '备注',
 RefTemperature VARCHAR(20) COMMENT '参考温度',
 TappingVoltages VARCHAR(80) COMMENT '分接电压(V)',
 Coolant VARCHAR(24) COMMENT '冷却剂',
 FanMode VARCHAR(24) COMMENT '风机模式',
 Flow FLOAT COMMENT '流量',
 K2 FLOAT COMMENT 'k2',
 BackpackPower FLOAT COMMENT '背包功率',
 TempRiseReference VARCHAR(24) COMMENT '温升参考',
 ExternalCirculation VARCHAR(24) COMMENT '外循环',
 FirstTempRise VARCHAR(24) COMMENT '首台温升',
 BackpackPerformance VARCHAR(24) COMMENT '背包性能',
 FatalMark VARCHAR(256) COMMENT '错误标记',
 HVMaterial VARCHAR(4) COMMENT '高压材质',
 LVMaterial VARCHAR(4) COMMENT '低压材质',
 SoundPowerLevel BOOLEAN DEFAULT FALSE COMMENT '是否Power类型的SoundLevel',
 TempRiseTestingVoltage FLOAT COMMENT '温升试验电压',
 TempRiseTestingCurrent FLOAT COMMENT '温升试验电流',
 TempRiseHVCorrectionFactor FLOAT COMMENT '高压温升校正系数',
 TempRiseLVCorrectionFactor FLOAT COMMENT '低压温升校正系数',
 TempRiseRelativeTo VARCHAR(16) COMMENT '温升相对于',
 PRIMARY KEY (ID)
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `userInfoTable`(
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(20) NOT NULL,
  `password` VARCHAR(20) NOT NULL,
  `alias` VARCHAR(20),
  `role` VARCHAR(20),
  `lastLoginTime` DATETIME,
  PRIMARY KEY (`id`))ENGINE=InnoDB DEFAULT CHARSET=utf8;


INSERT INTO userInfoTable
(id, name, password, role, alias, lastLoginTime)
VALUES
(0, 'chenjianlin', '123456789', 'manager', 'chenjianlin', NOW());

INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'liuhe', '123456', 'normal', '刘赫', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'yangzhonghua', '123456', 'normal', '杨忠华', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'wangguoqiang', '123456', 'normal', '王国强', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'liufangyang', '123456', 'normal', '刘芳扬', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'miaowenqing', '123456', 'normal', '缪文青', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'zhaoguang', '123456', 'normal', '赵光', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'yuanjianjie', '123456', 'normal', '袁剑杰', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'lijianming', '123456', 'normal', '李建明', NOW());
INSERT INTO userInfoTable(id, name, password, role, alias, lastLoginTime) VALUES(0, 'hitachi-abb', '123456', 'normal', 'hitachi-abb', NOW());
/* liuhe  yangzhonghua wangguoqiang liufangyang miaowenqing zhaoguang yuanjianjie lijianming hitachi-abb */

CREATE TABLE IF NOT EXISTS `pressureRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `nyhl` VARCHAR(16),
  `nylh` VARCHAR(16),
  `nysj` VARCHAR(16),
  `nylh2` VARCHAR(16),
  `nyjl1` VARCHAR(16),
  `nyjl2` VARCHAR(16),
  `nyjl3` VARCHAR(16),
  PRIMARY KEY (`workflow_id`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `partialDischargeRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `pca18` FLOAT,
  `pcb18` FLOAT,
  `pcc18` FLOAT,
  `pca13` FLOAT,
  `pcb13` FLOAT,
  `pcc13` FLOAT,
  PRIMARY KEY (`workflow_id`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `noiseRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `zsdy` VARCHAR(16),
  `zsbz` VARCHAR(16),
  `zsxz` VARCHAR(16),
  `zsd1` DOUBLE,
  `qbjzsd1` DOUBLE,
  `hbjzsd1` DOUBLE,
  `zsd2` DOUBLE,
  `qbjzsd2` DOUBLE,
  `hbjzsd2` DOUBLE,
  `zsd3` DOUBLE,
  `qbjzsd3` DOUBLE,
  `hbjzsd3` DOUBLE,
  `zsd4` DOUBLE,
  `qbjzsd4` DOUBLE,
  `hbjzsd4` DOUBLE,
  `zsd5` DOUBLE,
  `qbjzsd5` DOUBLE,
  `hbjzsd5` DOUBLE,
  `zsd6` DOUBLE,
  `qbjzsd6` DOUBLE,
  `hbjzsd6` DOUBLE,
  `zsd7` DOUBLE,
  `qbjzsd7` DOUBLE,
  `hbjzsd7` DOUBLE,
  `zsd8` DOUBLE,
  `qbjzsd8` DOUBLE,
  `hbjzsd8` DOUBLE,
  `zsd9` DOUBLE,
  `qbjzsd9` DOUBLE,
  `hbjzsd9` DOUBLE,
  `zsd10` DOUBLE,
  `qbjzsd10` DOUBLE,
  `hbjzsd10` DOUBLE,
  `zsd11` DOUBLE,
  `qbjzsd11` DOUBLE,
  `hbjzsd11` DOUBLE,
  `zsd12` DOUBLE,
  `qbjzsd12` DOUBLE,
  `hbjzsd12` DOUBLE,
  `length` DOUBLE,
  `width` DOUBLE,
  `height` DOUBLE,
  `an_af` VARCHAR(6) COMMENT "AN or AF" DEFAULT "AF",
  `ip` VARCHAR(6) COMMENT "产品状态",
  `distance` DOUBLE COMMENT "测量距离",
  PRIMARY KEY (`workflow_id`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;



CREATE TABLE IF NOT EXISTS `voltageCurrentRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `load_type` VARCHAR(16) NOT NULL,
  `tapping_position` VARCHAR(24) NOT NULL,
  `temperature`FLOAT,
  `uab` FLOAT,
  `ubc` FLOAT,
  `uca` FLOAT,
  `uabc` FLOAT,
  `puab` FLOAT,
  `pubc` FLOAT,
  `puca` FLOAT,
  `puabc` FLOAT,
  `ia` FLOAT,
  `ib` FLOAT,
  `ic` FLOAT,
  `iabc` FLOAT,
  `pa` FLOAT,
  `pb` FLOAT,
  `pc` FLOAT,
  `p` FLOAT,
  `fu` FLOAT,
  `induction_time` FLOAT,
  PRIMARY KEY (`workflow_id`, `tapping_position`, `load_type`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `insulationRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `jywd` VARCHAR(16),
  `jysd` VARCHAR(16),
  `jysydy` VARCHAR(16),
  `jyhl` VARCHAR(16),
  `jylh` VARCHAR(16),
  `jylh2` VARCHAR(16),
  `jytx` VARCHAR(16),
  `jyxq` VARCHAR(16),
  `jyjl1` VARCHAR(16),
  `jyjl2` VARCHAR(16),
  `jyjl3` VARCHAR(16),
  `jyjl4` VARCHAR(16),
  `jyjl5` VARCHAR(16),
  PRIMARY KEY (`workflow_id`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;



CREATE TABLE IF NOT EXISTS `inductionRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `gydy` VARCHAR(16),
  `gypl` VARCHAR(16),
  `gysj` VARCHAR(16),
  `gyjl` VARCHAR(16),
  PRIMARY KEY (`workflow_id`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `commonTempRiseConfigRecord` (
  `ID` VARCHAR(16) NOT NULL COMMENT "试验ID",
  `workflow_id` VARCHAR(16) NOT NULL COMMENT "工作令ID",
  `testing_phase` VARCHAR(8) NOT NULL COMMENT "试验阶段",
  `testing_status` VARCHAR(8) NOT NULL COMMENT "试验状态",
  `testing_index` INT NOT NULL COMMENT "试验次数",
  `cooling_mode` VARCHAR(16) NOT NULL COMMENT "冷却方式",
  `testing_mode` INT NOT NULL DEFAULT 1 COMMENT "试验类型",
  `remark` VARCHAR(256) COMMENT "备注",
  `testing_user` VARCHAR(32) COMMENT "用户",
  `datetime` DATETIME COMMENT "试验时间",
  PRIMARY KEY (`ID`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE `commonTempRiseTestRecord` (
    `ID` VARCHAR(16) NOT NULL COMMENT '试验ID',
    `Timestamp` DATETIME NOT NULL COMMENT '数据采集试验',
    `ua` FLOAT,
    `ub` FLOAT,
    `uc` FLOAT,
    `u3` FLOAT,
    `ia` FLOAT,
    `ib` FLOAT,
    `ic` FLOAT,
    `i3` FLOAT,
    `p3` FLOAT,
    `fu` FLOAT,
    `AmbientATemperature`  FLOAT,
    `AmbientBTemperature`  FLOAT,
    `AmbientCTemperature`  FLOAT,
    `AmbientDTemperature`  FLOAT,
    `WindingATemperature` FLOAT,
    `WindingBTemperature` FLOAT,
    `WindingCTemperature` FLOAT,
    `CoreTemperature` FLOAT,
    `Outlet1` FLOAT,
    `Outlet2` FLOAT,
    `Outlet3` FLOAT,
    `Outlet4` FLOAT,
    `Outlet5` FLOAT,
    `Outlet6` FLOAT,
    `Inlet1` FLOAT,
    `Inlet2` FLOAT,
    `Inlet3` FLOAT,
    `TopTemperature` FLOAT,
    `OutletWaterTemperature` FLOAT, 
    `InletWaterTemperature` FLOAT, 
    `AmbientTemperature1` FLOAT, 
    `AmbientTemperature2` FLOAT, 
    `OutletAirTemperature1` FLOAT, 
    `OutletAirTemperature2` FLOAT, 
    `OutletAirTemperature3` FLOAT, 
    `OutletAirTemperature4` FLOAT, 
    `OutletAirTemperature5` FLOAT, 
    `OutletAirTemperature6` FLOAT, 
    `OutletAirTemperature7` FLOAT, 
    `OutletAirTemperature8` FLOAT, 
    `WaterFlowRate` FLOAT, 
    `workflow_id` VARCHAR(16),
    PRIMARY KEY (`ID`, `Timestamp`),
    FOREIGN KEY (`ID`) REFERENCES `commonTempRiseConfigRecord`(`ID`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE `commonTempRiseTestResistance` (
    `ID` VARCHAR(16) NOT NULL COMMENT '试验ID',
    `VoltageType` TINYINT NOT NULL COMMENT '电压类型',
    `SortIndex` INT NOT NULL COMMENT '序号',
    `CurrentTime` VARCHAR(16) NOT NULL,
    `CurrentHV`  FLOAT,
    `CurrentLV`  FLOAT,
    `ResistanceHV`  FLOAT,
    `ResistanceLV`  FLOAT,
    PRIMARY KEY (`ID`, `VoltageType`, `SortIndex`),
    FOREIGN KEY (`ID`) REFERENCES `commonTempRiseConfigRecord`(`ID`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `tempRiseCoolResistance` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `testing_status` VARCHAR(8) NOT NULL COMMENT "试验状态",
  `testing_index` INT NOT NULL COMMENT "试验次数",
  `cooling_mode` VARCHAR(16) NOT NULL COMMENT "冷却方式",
  `highVoltageResistance1` FLOAT,
  `lowVoltageResistance11` FLOAT,
  `lowVoltageResistance12` FLOAT,
  `highVoltageResistance2` FLOAT,
  `lowVoltageResistance21` FLOAT,
  `lowVoltageResistance22` FLOAT,
  `highVoltageCurrent` FLOAT,
  `lowVoltageCurrent1` FLOAT,
  `lowVoltageCurrent2` FLOAT,
  `temperature` FLOAT,
  PRIMARY KEY (`workflow_id`, `testing_status`, `testing_index`, `cooling_mode`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
  )ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `voltageRatioInfoRecord` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `TappingPosition` INT NOT NULL,
  `TappingVoltage` FLOAT,
  `CalRatio` FLOAT,
  `ErrorAB` FLOAT,
  `ErrorBC` FLOAT,
  `ErrorCA` FLOAT,
  `ConnectionGroup1` VARCHAR(16),
  `ConnectionGroup2` VARCHAR(16),
  PRIMARY KEY (`workflow_id`, `TappingPosition`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;


CREATE TABLE IF NOT EXISTS `DCResistanceInfo` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `Winding` VARCHAR(16) NOT NULL,
  `Tapping` VARCHAR(16) NOT NULL,
  `AB` FLOAT,
  `BC` FLOAT,
  `CA` FLOAT,
  `Temperature` FLOAT,
  `MaxError` FLOAT,
  `DateTime` DATETIME,
  PRIMARY KEY (`workflow_id`, `Winding`, `Tapping`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `tempRiseCommonInfo` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `TestingPhase` VARCHAR(8) NOT NULL,
  `TestIndex` INT NOT NULL,
  `CoolingMode` VARCHAR(16) NOT NULL,
  `TempRiseTestingVoltage` FLOAT COMMENT '温升试验电压',
  `TempRiseTestingCurrent` FLOAT COMMENT '温升试验电流',
  `TempRiseHVCorrectionFactor` FLOAT COMMENT '高压温升校正系数',
  `TempRiseLVCorrectionFactor` FLOAT COMMENT '低压温升校正系数',
  `TempRiseRelativeTo` VARCHAR(16) COMMENT '温升相对于',
  `CoolingEquipment` INT NOT NULL DEFAULT 0 COMMENT '水冷设备，0-80kw 1-200kw',
  PRIMARY KEY (`workflow_id`, `TestingPhase`, `TestIndex`, `CoolingMode`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS tempRiseChannelDefinition (
    id           BIGINT PRIMARY KEY AUTO_INCREMENT,
    workflow_id  VARCHAR(128) NOT NULL COMMENT '产品工作令号',
    cooling_mode VARCHAR(32)  NOT NULL COMMENT '冷却方式: AF / AF+ / AFWF',
    channel_defs JSON         NOT NULL COMMENT '通道定义JSON数组',
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_workflow_cooling (workflow_id, cooling_mode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='温升测试通道定义表';

CREATE TABLE IF NOT EXISTS tempRiseTestRecord (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    test_info_id          VARCHAR(36)  NOT NULL COMMENT '关联 commonTempRiseConfigRecord.ID',
    workflow_id           VARCHAR(128) NOT NULL COMMENT '产品工作令号',
    timestamp             DATETIME     NOT NULL COMMENT '采集时间点',
    -- 固定字段: 电压/电流/功率/频率
    ua FLOAT DEFAULT NULL COMMENT 'A相电压(V)',
    ub FLOAT DEFAULT NULL COMMENT 'B相电压(V)',
    uc FLOAT DEFAULT NULL COMMENT 'C相电压(V)',
    u3 FLOAT DEFAULT NULL COMMENT '三相平均电压(V)',
    ia FLOAT DEFAULT NULL COMMENT 'A相电流(A)',
    ib FLOAT DEFAULT NULL COMMENT 'B相电流(A)',
    ic FLOAT DEFAULT NULL COMMENT 'C相电流(A)',
    i3 FLOAT DEFAULT NULL COMMENT '三相平均电流(A)',
    p3 FLOAT DEFAULT NULL COMMENT '三相总有功功率(kW)',
    fu FLOAT DEFAULT NULL COMMENT '频率(Hz)',
    -- 动态字段: 用户自定义温度通道
    temperatures          JSON         NOT NULL COMMENT '温度通道值',
    -- 固定字段: 水冷设备 (仅 AFWF 模式有值)
    outlet_water_temp     FLOAT DEFAULT NULL COMMENT '出水口温度(℃)',
    inlet_water_temp      FLOAT DEFAULT NULL COMMENT '回水口温度(℃)',
    ambient_temp_1        FLOAT DEFAULT NULL COMMENT '环境温度1(℃)',
    ambient_temp_2        FLOAT DEFAULT NULL COMMENT '环境温度2(℃)',
    outlet_air_temp_1     FLOAT DEFAULT NULL COMMENT '出风口温度1(℃)',
    outlet_air_temp_2     FLOAT DEFAULT NULL COMMENT '出风口温度2(℃)',
    outlet_air_temp_3     FLOAT DEFAULT NULL COMMENT '出风口温度3(℃)',
    outlet_air_temp_4     FLOAT DEFAULT NULL COMMENT '出风口温度4(℃)',
    outlet_air_temp_5     FLOAT DEFAULT NULL COMMENT '出风口温度5(℃)',
    outlet_air_temp_6     FLOAT DEFAULT NULL COMMENT '出风口温度6(℃)',
    outlet_air_temp_7     FLOAT DEFAULT NULL COMMENT '出风口温度7(℃)',
    outlet_air_temp_8     FLOAT DEFAULT NULL COMMENT '出风口温度8(℃)',
    water_flow_rate       FLOAT DEFAULT NULL COMMENT '水流量(m³/h)',
    INDEX idx_workflow_time (workflow_id, timestamp),
    INDEX idx_test_info (test_info_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='温升测试数据记录表';