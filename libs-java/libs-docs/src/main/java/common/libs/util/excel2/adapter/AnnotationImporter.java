package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ImportConfig;
import common.libs.util.excel2.pipeline.ImportPipeline;
import java.util.List;

public class AnnotationImporter {

    public static <T> List<T> importFromConfig(Class<T> clazz, ImportConfig config) {
        ImportPipeline.Config pipelineConfig = ImportPipeline.Config.builder()
            .inputStream(config.getInputStream())
            .workbook(config.getWorkbook())
            .sheetName(config.getSheetName())
            .sheetIdx(config.getSheetIdx())
            .headerRowNum(config.getHeaderRowNum())
            .dataRowStart(config.getDataRowStart())
            .valueCodec(config.getValueCodec())
            .build();
        return ImportPipeline.importExcel(clazz, pipelineConfig);
    }
}
