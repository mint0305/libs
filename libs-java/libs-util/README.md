# libs-util

通用工具类库，提供各种常用的工具方法来简化开发工作。

## 功能特性

### 1. AppAsserts - 断言工具类
提供各种常用的断言方法，用于验证输入参数和业务逻辑条件。

### 2. AppStrings - 字符串工具类
提供各种字符串处理方法，包括格式化、解析、分割等。

### 3. AppCollections - 集合工具类
提供各种集合操作方法，简化集合处理逻辑。

### 4. AppNumbers - 数字工具类
提供各种数字处理方法，包括格式化、转换和计算等。

### 5. AppObjects - 对象工具类
提供各种对象处理方法。

### 6. AppTimes - 时间工具类
提供各种时间处理方法，包括解析、格式化、计算等。

## 使用示例

### 断言使用
```java
// 断言对象不为null
AppAsserts.assertNotNull(user, "用户不能为空");

// 断言数字大于0
AppAsserts.assertPositive(age, "年龄必须大于0");
```

### 字符串处理
```java
// 获取字符串尾部
String fileName = AppStrings.tailExclude("/path/to/file.txt", "/"); // 返回 "file.txt"

// 字符串格式化
String result = AppStrings.sprintf("Hello %s, you are %d years old", "John", 25);
```

### 集合操作
```java
// 安全地将集合转换为List
List<String> list = AppCollections.safeToList(stringSet);

// 判断集合是否包含元素
boolean contains = AppCollections.contains(stringList, "test");
```

### 数字处理
```java
// 计算百分比
String percentage = AppNumbers.percentage(25, 100); // 返回 "25.00%"

// 获取数字绝对值
BigDecimal absValue = AppNumbers.abs(-10); // 返回 10
```

### 时间处理
```java
// 获取当前时间
LocalDateTime now = AppTimes.now();

// 计算两个时间之间的天数差
long days = AppTimes.daysBetween(startTime, endTime);

// 获取小时整点时间
LocalDateTime sharpHour = AppTimes.sharpHourExact(LocalDateTime.now());
```

## 测试

所有工具类都配有单元测试，确保功能的正确性。

## 依赖

该库依赖于以下组件：
- Guava
- Apache Commons Lang3
- Jackson
- Spring Core
- Thymeleaf
- Nimbus JOSE + JWT
- SnakeYAML
- Gson

## 构建

使用Gradle进行构建：
```bash
./gradlew build
```

## 发布

该库已发布到内部仓库，可通过以下方式引入：
```gradle
implementation 'com.yourcompany:libs-util:1.0.0'
