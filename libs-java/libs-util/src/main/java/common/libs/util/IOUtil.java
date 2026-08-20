package common.libs.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FileUtils;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.FileSystemResource;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.function.Consumer;
import java.util.stream.Collectors;

@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class IOUtil {

    public static String readPathAsString(String path) {
        FileSystemResource fileSystemResource = new FileSystemResource(path);
        try {
            return FileUtils.readFileToString(fileSystemResource.getFile(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    public static String classpathAsString(String path) {
        try (InputStream is = IOUtil.class.getResourceAsStream(path)) {
            if (is == null) {
                throw new IllegalArgumentException("File not found in classpath: " + path);
            }
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                return reader.lines().collect(Collectors.joining("\n"));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to read file: " + path, e);
        }
    }

    public static InputStream classpathInputStream(String path) {
        try {
            return new ClassPathResource(path).getInputStream();
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    public static void o2i(Consumer<OutputStream> oconsumer, Consumer<InputStream> iconsumer) {
        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
        oconsumer.accept(byteArrayOutputStream);
        InputStream inputStream = new ByteArrayInputStream(byteArrayOutputStream.toByteArray());
        iconsumer.accept(inputStream);
    }
}
