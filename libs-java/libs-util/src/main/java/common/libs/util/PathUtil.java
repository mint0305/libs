package common.libs.util;


import java.util.Optional;

public class PathUtil {
    public static Optional<String> nameOfPath(String path) {
        return StringUtil.tailExclude(path, "/");
    }
}
