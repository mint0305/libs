package common.libs.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FilterCondition {
    private String field;
    private FilterOp op;
    private Object value;
    private List<Object> values;
    private Object startValue;
    private Object endValue;

    public static FilterCondition of(String field, FilterOp op) {
        FilterCondition c = new FilterCondition();
        c.setField(field);
        c.setOp(op);
        return c;
    }

    public static FilterCondition ofValue(String field, FilterOp op, Object value) {
        FilterCondition c = of(field, op);
        c.setValue(value);
        return c;
    }

    public static FilterCondition ofValues(String field, List<Object> values) {
        FilterCondition c = of(field, FilterOp.in);
        c.setValues(values);
        return c;
    }

    public static FilterCondition ofRange(String field, Object start, Object end) {
        FilterCondition c = of(field, FilterOp.between);
        c.setStartValue(start);
        c.setEndValue(end);
        return c;
    }
}
