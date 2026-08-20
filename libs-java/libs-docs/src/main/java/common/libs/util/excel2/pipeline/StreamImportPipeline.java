package common.libs.util.excel2.pipeline;

import common.libs.util.StringUtil;
import common.libs.util.excel2.codec.DefaultValueCodec;
import common.libs.util.excel2.exception.ExcelImportException;
import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.core.ExcelConstants;
import common.libs.util.excel2.core.sax.HssfSheetEventListener;
import common.libs.util.excel2.core.sax.SaxSheetHandler;
import common.libs.util.excel2.metadata.ExcelMapping;
import common.libs.util.excel2.metadata.MappingMode;
import common.libs.util.excel2.metadata.MetadataCache;
import org.apache.poi.hssf.eventusermodel.FormatTrackingHSSFListener;
import org.apache.poi.hssf.eventusermodel.HSSFEventFactory;
import org.apache.poi.hssf.eventusermodel.HSSFRequest;
import org.apache.poi.hssf.eventusermodel.MissingRecordAwareHSSFListener;
import org.apache.poi.poifs.filesystem.FileMagic;
import org.apache.poi.poifs.filesystem.POIFSFileSystem;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.apache.poi.openxml4j.opc.OPCPackage;
import org.apache.poi.xssf.eventusermodel.XSSFReader;
import org.apache.poi.xssf.eventusermodel.XSSFSheetXMLHandler;
import org.apache.poi.xssf.model.SharedStrings;
import org.apache.poi.xssf.model.StylesTable;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.xml.sax.InputSource;
import org.xml.sax.XMLReader;

import javax.xml.parsers.SAXParserFactory;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public class StreamImportPipeline {

    @AllArgsConstructor(access = AccessLevel.PRIVATE)
    @Builder
    @Getter
    public static class Config {
        private InputStream inputStream;
        private String sheetName;
        @Builder.Default
        private Integer sheetIdx = -1;
        @Builder.Default
        private Integer headerRowNum = -1;
        @Builder.Default
        private Integer dataRowStart = -1;
        @Builder.Default
        private ValueCodec valueCodec = new DefaultValueCodec();
        @Builder.Default
        private Integer maxHeaderSearchRows = ExcelConstants.MAX_HEADER_SEARCH_ROWS;
        private Consumer<?> rowConsumer;
    }

    public static <T> List<T> importExcel(Class<T> clazz, Config config) {
        List<T> items = new ArrayList<>();
        Consumer<T> consumer = items::add;
        importExcel(clazz, config, consumer);
        return items;
    }

    public static <T> void importExcel(Class<T> clazz, Config config, Consumer<T> rowConsumer) {
        if (config.inputStream == null) {
            throw new ExcelImportException("InputStream is required for streaming import");
        }
        try (InputStream checkedStream = FileMagic.prepareToCheckMagic(config.inputStream)) {
            FileMagic fileMagic = FileMagic.valueOf(checkedStream);
            if (fileMagic == FileMagic.OLE2) {
                importXls(clazz, config, rowConsumer, checkedStream);
                return;
            }
            if (fileMagic == FileMagic.OOXML) {
                importXlsx(clazz, config, rowConsumer, checkedStream);
                return;
            }
            throw new ExcelImportException("Unsupported excel format for streaming import");
        } catch (Exception e) {
            throw new ExcelImportException(StringUtil.sprintf("Stream import failed: %s", e.getMessage()), e);
        }
    }

    private static <T> void importXlsx(Class<T> clazz, Config config, Consumer<T> rowConsumer, InputStream inputStream) {
        try (OPCPackage pkg = OPCPackage.open(inputStream)) {
            XSSFReader reader = new XSSFReader(pkg);
            StylesTable styles = reader.getStylesTable();
            SharedStrings sst = reader.getSharedStringsTable();

            ExcelMapping mapping = MetadataCache.getOrCreate(clazz, MappingMode.IMPORT);
            SaxSheetHandler<T> handler = new SaxSheetHandler<>(
                clazz,
                mapping,
                config.valueCodec,
                rowConsumer,
                config.headerRowNum != null ? config.headerRowNum : -1,
                config.dataRowStart != null ? config.dataRowStart : -1,
                config.maxHeaderSearchRows != null ? config.maxHeaderSearchRows : ExcelConstants.MAX_HEADER_SEARCH_ROWS
            );

            XMLReader parser = SAXParserFactory.newInstance().newSAXParser().getXMLReader();
            parser.setContentHandler(new XSSFSheetXMLHandler(styles, null, sst, handler, new DataFormatter(), false));

            XSSFReader.SheetIterator it = (XSSFReader.SheetIterator) reader.getSheetsData();
            int idx = 0;
            boolean parsed = false;
            while (it.hasNext()) {
                try (InputStream sheetStream = it.next()) {
                    String name = it.getSheetName();
                    if (config.sheetName != null && !config.sheetName.trim().isEmpty()) {
                        if (!config.sheetName.equals(name)) {
                            idx++;
                            continue;
                        }
                    } else if (config.sheetIdx != null && config.sheetIdx >= 0) {
                        if (config.sheetIdx != idx) {
                            idx++;
                            continue;
                        }
                    } else if (idx != 0) {
                        idx++;
                        continue;
                    }

                    parser.parse(new InputSource(sheetStream));
                    parsed = true;
                    break;
                }
            }

            if (!parsed) {
                throw new ExcelImportException("Sheet not found");
            }
        } catch (Exception e) {
            throw new ExcelImportException(StringUtil.sprintf("Stream import xlsx failed: %s", e.getMessage()), e);
        }
    }

    private static <T> void importXls(Class<T> clazz, Config config, Consumer<T> rowConsumer, InputStream inputStream) {
        try (POIFSFileSystem poifs = new POIFSFileSystem(inputStream)) {
            ExcelMapping mapping = MetadataCache.getOrCreate(clazz, MappingMode.IMPORT);
            HSSFRequest request = new HSSFRequest();
            HssfSheetEventListener<T> handler = new HssfSheetEventListener<>(
                clazz,
                mapping,
                config.valueCodec,
                rowConsumer,
                config.headerRowNum != null ? config.headerRowNum : -1,
                config.dataRowStart != null ? config.dataRowStart : -1,
                config.maxHeaderSearchRows != null ? config.maxHeaderSearchRows : ExcelConstants.MAX_HEADER_SEARCH_ROWS,
                config.sheetName,
                config.sheetIdx,
                null
            );
            FormatTrackingHSSFListener formatTracking = new FormatTrackingHSSFListener(handler);
            handler.setFormatListener(formatTracking);
            MissingRecordAwareHSSFListener missingAware = new MissingRecordAwareHSSFListener(formatTracking);
            request.addListenerForAllRecords(missingAware);

            HSSFEventFactory factory = new HSSFEventFactory();
            factory.processWorkbookEvents(request, poifs);
            handler.finish();
            if (!handler.isTargetSheetSeen()) {
                throw new ExcelImportException("Sheet not found");
            }
        } catch (Exception e) {
            throw new ExcelImportException(StringUtil.sprintf("Stream import xls failed: %s", e.getMessage()), e);
        }
    }
}
