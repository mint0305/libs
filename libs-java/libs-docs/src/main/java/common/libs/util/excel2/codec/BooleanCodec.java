package common.libs.util.excel2.codec;

import java.util.Set;

public final class BooleanCodec {
    private static final String Y = "Y";
    private static final String N = "N";

    private static final Set<String> TRUE_SET = Set.of("y", "yes", "true", "1");
    private static final Set<String> FALSE_SET = Set.of("n", "no", "false", "0");

    private BooleanCodec() {
    }

    public static String toExcelBoolStr(Boolean value) {
        if (value == null) {
            return null;
        }
        return value ? Y : N;
    }

    public static Boolean parseBoolean(String value) {
        if (value == null) {
            return null;
        }
        String lowerCase = value.trim().toLowerCase();
        if (TRUE_SET.contains(lowerCase)) {
            return true;
        } else if (FALSE_SET.contains(lowerCase)) {
            return false;
        } else {
            return null;
        }
    }
}
