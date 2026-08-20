package common.libs.util.excel2.style;

import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Workbook;

public interface StyleProvider {
    CellStyle headerStyle(Workbook workbook);

    CellStyle dataStyle(Workbook workbook);
}
