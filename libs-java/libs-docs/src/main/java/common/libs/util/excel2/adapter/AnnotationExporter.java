package common.libs.util.excel2.adapter;

import common.libs.util.excel2.ExportFormat;
import common.libs.util.excel2.pipeline.ExportPipeline;
import java.io.OutputStream;
import java.util.List;
import org.apache.poi.ss.usermodel.Workbook;

public class AnnotationExporter {

  public static <T> void exportToWorkbook(
      Class<T> clazz, List<T> data, Workbook workbook, String sheetName, ExportFormat format) {
    ExportPipeline.Config config =
        ExportPipeline.Config.builder()
            .data(data)
            .clazz(clazz)
            .workbook(workbook)
            .sheetName(sheetName)
            .format(format)
            .build();
    ExportPipeline.exportExcel(config);
  }

  public static <T> void exportToStream(
      Class<T> clazz,
      List<T> data,
      OutputStream outputStream,
      String sheetName,
      ExportFormat format) {
    ExportPipeline.Config config =
        ExportPipeline.Config.builder()
            .data(data)
            .clazz(clazz)
            .outputStream(outputStream)
            .sheetName(sheetName)
            .format(format)
            .build();
    ExportPipeline.exportExcel(config);
  }
}
