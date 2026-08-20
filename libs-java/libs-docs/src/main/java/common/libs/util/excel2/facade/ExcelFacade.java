package common.libs.util.excel2.facade;

import common.libs.util.excel2.ExcelTable;
import common.libs.util.excel2.ExportFormat;
import common.libs.util.excel2.exception.ExcelImportException;
import common.libs.util.excel2.ImportConfig;
import common.libs.util.excel2.ImportResult;
import common.libs.util.excel2.ImportStats;
import common.libs.util.excel2.adapter.AnnotationExporter;
import common.libs.util.excel2.adapter.AnnotationImporter;
import common.libs.util.excel2.adapter.StreamExporter;
import common.libs.util.excel2.adapter.StreamImporter;
import common.libs.util.excel2.adapter.TableImporter;
import org.apache.poi.ss.usermodel.Workbook;

import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Consumer;

public class ExcelFacade {

    public static ImportResult importData(ImportConfig config) {
        if (config == null) {
            throw new ExcelImportException("Import config is required");
        }
        if (config.getMode() == null) {
            throw new ExcelImportException("Import mode is required");
        }
        try {
            return switch (config.getMode()) {
                case ANNOTATION -> importAnnotation(config);
                case TABLE -> importTableData(config);
                case STREAM -> importStreamData(config);
            };
        } catch (Exception e) {
            throw new ExcelImportException("Import failed [" + config.getMode() + "]: " + e.getMessage(), e);
        }
    }

    private static ImportResult importAnnotation(ImportConfig config) {
        Class<Object> targetClass = requireTargetClass(config);
        List<?> rows = AnnotationImporter.importFromConfig(targetClass, config);
        int processed = rows.size();
        return ImportResult.builder()
            .rows(rows)
            .stats(ImportStats.builder()
                .totalRows(processed)
                .processedRows(processed)
                .skippedRows(0)
                .errorRows(0)
                .build())
            .errors(Collections.emptyList())
            .build();
    }

    private static ImportResult importTableData(ImportConfig config) {
        ExcelTable table = TableImporter.importFromConfig(config);
        int processed = table.getRows() == null ? 0 : table.getRows().size();
        List<String> errors = table.getErrors() == null ? Collections.emptyList() : table.getErrors();
        return ImportResult.builder()
            .table(table)
            .stats(ImportStats.builder()
                .totalRows(processed)
                .processedRows(processed)
                .skippedRows(0)
                .errorRows(errors.size())
                .build())
            .errors(errors)
            .build();
    }

    @SuppressWarnings("unchecked")
    private static ImportResult importStreamData(ImportConfig config) {
        if (config.getInputStream() == null) {
            throw new ExcelImportException("inputStream is required for STREAM mode");
        }
        Class<Object> targetClass = requireTargetClass(config);
        AtomicInteger processedRows = new AtomicInteger(0);
        List<Object> rows = config.isCollectRows() ? new ArrayList<>() : null;
        Consumer<Object> externalConsumer = (Consumer<Object>) config.getRowConsumer();
        Consumer<Object> wrappedConsumer = row -> {
            processedRows.incrementAndGet();
            if (rows != null) {
                rows.add(row);
            }
            if (externalConsumer != null) {
                externalConsumer.accept(row);
            }
        };
        StreamImporter.importFromConfig(targetClass, config, wrappedConsumer);
        int processed = processedRows.get();
        return ImportResult.builder()
            .rows(rows)
            .stats(ImportStats.builder()
                .totalRows(processed)
                .processedRows(processed)
                .skippedRows(0)
                .errorRows(0)
                .build())
            .errors(Collections.emptyList())
            .build();
    }

    @SuppressWarnings("unchecked")
    private static Class<Object> requireTargetClass(ImportConfig config) {
        if (config.getTargetClass() == null) {
            throw new ExcelImportException("targetClass is required for mode " + config.getMode());
        }
        return (Class<Object>) config.getTargetClass();
    }

    public static <T> void exportExcel(Class<T> clazz, List<T> data, Workbook workbook, String sheetName, ExportFormat format) {
        AnnotationExporter.exportToWorkbook(clazz, data, workbook, sheetName, format);
    }

    public static <T> void exportExcel(Class<T> clazz, List<T> data, OutputStream outputStream, String sheetName, ExportFormat format) {
        AnnotationExporter.exportToStream(clazz, data, outputStream, sheetName, format);
    }

    public static <T> void exportExcelStreaming(Class<T> clazz, List<T> data, OutputStream outputStream, String sheetName, ExportFormat format) {
        StreamExporter.exportToStream(clazz, data, outputStream, sheetName, format);
    }
}
