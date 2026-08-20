package common.libs.util;

import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.reader.UnicodeReader;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * 配置文件格式解析工具类。
 * 支持 YAML、TOML 等结构化配置文件的加载与解析。
 */
public class ConfigFormatUtil {

    public static <T> T loadClasspath(String filePath, Class<T> cls) {
        return JsonUtil.convert(loadMapFromClasspath(filePath), cls);
    }

    public static Object loadObjectFromClasspath(String filePath) {
        try (InputStream inputStream = IOUtil.classpathInputStream(filePath)) {
            return yamlHandler(inputStream);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public static Map<String, Object> loadMapFromClasspath(String filePath) {
        try (InputStream inputStream = IOUtil.classpathInputStream(filePath)) {
            return (Map<String, Object>) yamlHandler(inputStream);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    /**
     * 单个yaml文件处理
     */
    public static Object yamlHandler(InputStream inputStream) {
        try (UnicodeReader reader = new UnicodeReader(inputStream)) {
            Yaml yaml = new Yaml();
            return yaml.load(reader);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }
}
