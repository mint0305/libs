package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ExcelTable;
import common.libs.util.excel2.ImportConfig;
import common.libs.util.excel2.pipeline.TableImportPipeline;

public class TableImporter {

    public static ExcelTable importFromConfig(ImportConfig config) {
        TableImportPipeline.Config pipelineConfig = TableImportPipeline.Config.builder()
            .inputStream(config.getInputStream())
            .workbook(config.getWorkbook())
            .sheetName(config.getSheetName())
            .sheetIdx(config.getSheetIdx())
            .headerRowNum(config.getHeaderRowNum())
            .dataRowStart(config.getDataRowStart())
            .valueCodec(config.getValueCodec())
            .columns(config.getColumns())
            .build();
        return TableImportPipeline.importTable(pipelineConfig);
    }
}
