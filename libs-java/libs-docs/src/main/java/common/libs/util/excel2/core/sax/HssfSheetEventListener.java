package common.libs.util.excel2.core.sax;

import common.libs.util.excel2.codec.ValueCodec;
import common.libs.util.excel2.metadata.ExcelMapping;
import org.apache.poi.hssf.eventusermodel.FormatTrackingHSSFListener;
import org.apache.poi.hssf.eventusermodel.HSSFListener;
import org.apache.poi.hssf.record.BOFRecord;
import org.apache.poi.hssf.record.BlankRecord;
import org.apache.poi.hssf.record.BoolErrRecord;
import org.apache.poi.hssf.record.BoundSheetRecord;
import org.apache.poi.hssf.record.FormulaRecord;
import org.apache.poi.hssf.record.LabelRecord;
import org.apache.poi.hssf.record.LabelSSTRecord;
import org.apache.poi.hssf.record.MulBlankRecord;
import org.apache.poi.hssf.record.NumberRecord;
import org.apache.poi.hssf.record.Record;
import org.apache.poi.hssf.record.RowRecord;
import org.apache.poi.hssf.record.SSTRecord;
import org.apache.poi.hssf.record.StringRecord;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public class HssfSheetEventListener<T> implements HSSFListener {

    private final String requestedSheetName;
    private final Integer requestedSheetIdx;
    private final RowMappingHandler<T> rowMappingHandler;
    private FormatTrackingHSSFListener formatListener;
    private final List<BoundSheetRecord> boundSheets = new ArrayList<>();

    private SSTRecord sstRecord;
    private int currentSheetIdx = -1;
    private boolean inTargetSheet = false;
    private int currentRowNum = -1;
    private boolean targetSheetSeen = false;
    private boolean outputNextStringRecord;
    private int formulaColumn = -1;

    public HssfSheetEventListener(Class<T> clazz,
                                  ExcelMapping mapping,
                                  ValueCodec valueCodec,
                                  Consumer<T> rowConsumer,
                                  int headerRowNum,
                                  int dataRowStart,
                                  int maxHeaderSearchRows,
                                  String requestedSheetName,
                                  Integer requestedSheetIdx,
                                  FormatTrackingHSSFListener formatListener) {
        this.requestedSheetName = requestedSheetName;
        this.requestedSheetIdx = requestedSheetIdx;
        this.formatListener = formatListener;
        this.rowMappingHandler = new RowMappingHandler<>(
            clazz,
            mapping,
            valueCodec,
            rowConsumer,
            headerRowNum,
            dataRowStart,
            maxHeaderSearchRows
        );
    }

    public void setFormatListener(FormatTrackingHSSFListener formatListener) {
        this.formatListener = formatListener;
    }

    public boolean isTargetSheetSeen() {
        return targetSheetSeen;
    }

    @Override
    public void processRecord(Record record) {
        if (record instanceof BoundSheetRecord) {
            boundSheets.add((BoundSheetRecord) record);
            return;
        }
        if (record instanceof SSTRecord) {
            sstRecord = (SSTRecord) record;
            return;
        }
        if (record instanceof BOFRecord) {
            BOFRecord bof = (BOFRecord) record;
            if (bof.getType() == BOFRecord.TYPE_WORKSHEET) {
                flushCurrentRow();
                currentSheetIdx++;
                inTargetSheet = isTargetSheet(currentSheetIdx);
                if (inTargetSheet) {
                    targetSheetSeen = true;
                }
                resetSheetState();
            }
            return;
        }
        if (!inTargetSheet) {
            return;
        }

        if (record instanceof RowRecord) {
            RowRecord row = (RowRecord) record;
            ensureRowStarted(row.getRowNumber());
            return;
        }
        if (record instanceof LabelSSTRecord) {
            LabelSSTRecord rec = (LabelSSTRecord) record;
            ensureRowStarted(rec.getRow());
            String value = sstRecord == null ? null : sstRecord.getString(rec.getSSTIndex()).toString();
            rowMappingHandler.cell(rec.getColumn(), value);
            return;
        }
        if (record instanceof LabelRecord) {
            LabelRecord rec = (LabelRecord) record;
            ensureRowStarted(rec.getRow());
            rowMappingHandler.cell(rec.getColumn(), rec.getValue());
            return;
        }
        if (record instanceof NumberRecord) {
            NumberRecord rec = (NumberRecord) record;
            ensureRowStarted(rec.getRow());
            String value = formatListener.formatNumberDateCell(rec);
            rowMappingHandler.cell(rec.getColumn(), value);
            return;
        }
        if (record instanceof BoolErrRecord) {
            BoolErrRecord rec = (BoolErrRecord) record;
            ensureRowStarted(rec.getRow());
            if (rec.isBoolean()) {
                rowMappingHandler.cell(rec.getColumn(), String.valueOf(rec.getBooleanValue()));
            } else {
                rowMappingHandler.cell(rec.getColumn(), null);
            }
            return;
        }
        if (record instanceof BlankRecord) {
            BlankRecord rec = (BlankRecord) record;
            ensureRowStarted(rec.getRow());
            rowMappingHandler.cell(rec.getColumn(), null);
            return;
        }
        if (record instanceof MulBlankRecord) {
            MulBlankRecord rec = (MulBlankRecord) record;
            ensureRowStarted(rec.getRow());
            for (int col = rec.getFirstColumn(); col <= rec.getLastColumn(); col++) {
                rowMappingHandler.cell(col, null);
            }
            return;
        }
        if (record instanceof FormulaRecord) {
            FormulaRecord rec = (FormulaRecord) record;
            ensureRowStarted(rec.getRow());
            if (Double.isNaN(rec.getValue())) {
                outputNextStringRecord = true;
                formulaColumn = rec.getColumn();
            } else {
                rowMappingHandler.cell(rec.getColumn(), formatListener.formatNumberDateCell(rec));
            }
            return;
        }
        if (record instanceof StringRecord && outputNextStringRecord) {
            StringRecord rec = (StringRecord) record;
            rowMappingHandler.cell(formulaColumn, rec.getString());
            outputNextStringRecord = false;
            formulaColumn = -1;
        }
    }

    public void finish() {
        flushCurrentRow();
    }

    private boolean isTargetSheet(int idx) {
        if (requestedSheetName != null && !requestedSheetName.trim().isEmpty()) {
            if (idx < 0 || idx >= boundSheets.size()) {
                return false;
            }
            return requestedSheetName.equals(boundSheets.get(idx).getSheetname());
        }
        if (requestedSheetIdx != null && requestedSheetIdx >= 0) {
            return requestedSheetIdx == idx;
        }
        return idx == 0;
    }

    private void ensureRowStarted(int rowNum) {
        if (currentRowNum != rowNum) {
            flushCurrentRow();
            currentRowNum = rowNum;
            rowMappingHandler.startRow(rowNum);
        }
    }

    private void flushCurrentRow() {
        if (currentRowNum >= 0) {
            rowMappingHandler.endRow(currentRowNum);
            currentRowNum = -1;
        }
    }

    private void resetSheetState() {
        currentRowNum = -1;
        outputNextStringRecord = false;
        formulaColumn = -1;
    }
}
