package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ImportConfig;
import common.libs.util.excel2.pipeline.StreamImportPipeline;

import java.util.List;
import java.util.function.Consumer;

public class StreamImporter {

    public static <T> List<T> importFromConfig(Class<T> clazz, ImportConfig config) {
        StreamImportPipeline.Config pipelineConfig = StreamImportPipeline.Config.builder()
            .inputStream(config.getInputStream())
            .sheetName(config.getSheetName())
            .sheetIdx(config.getSheetIdx())
            .headerRowNum(config.getHeaderRowNum())
            .dataRowStart(config.getDataRowStart())
            .valueCodec(config.getValueCodec())
            .build();
        return StreamImportPipeline.importExcel(clazz, pipelineConfig);
    }

    public static <T> void importFromConfig(Class<T> clazz, ImportConfig config, Consumer<T> rowConsumer) {
        StreamImportPipeline.Config pipelineConfig = StreamImportPipeline.Config.builder()
            .inputStream(config.getInputStream())
            .sheetName(config.getSheetName())
            .sheetIdx(config.getSheetIdx())
            .headerRowNum(config.getHeaderRowNum())
            .dataRowStart(config.getDataRowStart())
            .valueCodec(config.getValueCodec())
            .build();
        StreamImportPipeline.importExcel(clazz, pipelineConfig, rowConsumer);
    }

}
