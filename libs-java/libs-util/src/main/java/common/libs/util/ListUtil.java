package common.libs.util;

import com.google.common.collect.Lists;

import java.util.ArrayList;
import java.util.List;

public class ListUtil {

    public static <T> List<T> mergeList(List<T> a, List<T> b) {
        ArrayList<T> newList = Lists.newArrayList(a);
        newList.addAll(b);
        return newList;
    }

}
