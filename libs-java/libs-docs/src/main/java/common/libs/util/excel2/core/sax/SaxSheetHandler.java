package common.libs.util.excel2.core.sax;

import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.metadata.ExcelMapping;
import org.apache.poi.xssf.eventusermodel.XSSFSheetXMLHandler;
import org.apache.poi.xssf.usermodel.XSSFComment;

import java.util.function.Consumer;

public class SaxSheetHandler<T> implements XSSFSheetXMLHandler.SheetContentsHandler {

    private final RowMappingHandler<T> delegate;

    public SaxSheetHandler(Class<T> clazz,
                           ExcelMapping mapping,
                           ValueCodec valueCodec,
                           Consumer<T> rowConsumer,
                           int headerRowNum,
                           int dataRowStart,
                           int maxHeaderSearchRows) {
        this.delegate = new RowMappingHandler<>(clazz, mapping, valueCodec, rowConsumer, headerRowNum, dataRowStart, maxHeaderSearchRows);
    }

    @Override
    public void startRow(int rowNum) {
        delegate.startRow(rowNum);
    }

    @Override
    public void endRow(int rowNum) {
        delegate.endRow(rowNum);
    }

    @Override
    public void cell(String cellReference, String formattedValue, XSSFComment comment) {
        if (cellReference == null) {
            return;
        }
        int colIdx = cellRefToCol(cellReference);
        delegate.cell(colIdx, formattedValue);
    }

    @Override
    public void headerFooter(String text, boolean isHeader, String tagName) {
    }

    private static int cellRefToCol(String cellReference) {
        int col = 0;
        for (int i = 0; i < cellReference.length(); i++) {
            char ch = cellReference.charAt(i);
            if (Character.isDigit(ch)) {
                break;
            }
            col = col * 26 + (Character.toUpperCase(ch) - 'A' + 1);
        }
        return col - 1;
    }

}
