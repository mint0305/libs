package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ExportFormat;
import common.libs.util.excel2.pipeline.StreamExportPipeline;
import java.io.OutputStream;
import java.util.List;

public class StreamExporter {

  public static <T> void exportToStream(
      Class<T> clazz,
      List<T> data,
      OutputStream outputStream,
      String sheetName,
      ExportFormat format) {
    StreamExportPipeline.Config config =
        StreamExportPipeline.Config.builder()
            .data(data)
            .clazz(clazz)
            .outputStream(outputStream)
            .sheetName(sheetName)
            .format(format)
            .build();
    StreamExportPipeline.exportExcel(config);
  }
}
