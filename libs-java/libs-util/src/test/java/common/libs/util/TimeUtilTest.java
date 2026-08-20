package common.libs.util;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

public class TimeUtilTest {

    @Test
    public void testNow() {
        LocalDateTime now = TimeUtil.now();
        assertNotNull(now);
        assertTrue(now.isAfter(LocalDateTime.now().minusSeconds(1)));
        assertTrue(now.isBefore(LocalDateTime.now().plusSeconds(1)));
    }

    @Test
    public void testToday() {
        LocalDate today = TimeUtil.today();
        assertNotNull(today);
        assertEquals(LocalDate.now(), today);
    }

    @Test
    public void testNowTime() {
        LocalTime nowTime = TimeUtil.nowTime();
        assertNotNull(nowTime);
    }

    @Test
    public void testIsSameDay() {
        LocalDateTime time1 = LocalDateTime.of(2023, 1, 1, 10, 30);
        LocalDateTime time2 = LocalDateTime.of(2023, 1, 1, 15, 45);
        LocalDateTime time3 = LocalDateTime.of(2023, 1, 2, 10, 30);
        
        assertTrue(TimeUtil.isSameDay(time1, time2));
        assertFalse(TimeUtil.isSameDay(time1, time3));
        assertFalse(TimeUtil.isSameDay(null, time1));
        assertFalse(TimeUtil.isSameDay(time1, null));
    }

    @Test
    public void testDaysBetween() {
        LocalDateTime start = LocalDateTime.of(2023, 1, 1, 10, 30);
        LocalDateTime end = LocalDateTime.of(2023, 1, 5, 15, 45);
        
        assertEquals(4, TimeUtil.daysBetween(start, end));
        assertEquals(-4, TimeUtil.daysBetween(end, start));
        assertEquals(0, TimeUtil.daysBetween(start, start));
        assertEquals(0, TimeUtil.daysBetween(null, end));
    }

    @Test
    public void testFirstDayOfMonth() {
        LocalDateTime time = LocalDateTime.of(2023, 2, 15, 10, 30);
        LocalDateTime firstDay = TimeUtil.firstDayOfMonth(time);
        assertEquals(LocalDateTime.of(2023, 2, 1, 0, 0), firstDay);
        assertNull(TimeUtil.firstDayOfMonth(null));
    }

    @Test
    public void testLastDayOfMonth() {
        LocalDateTime time = LocalDateTime.of(2023, 2, 15, 10, 30);
        LocalDateTime lastDay = TimeUtil.lastDayOfMonth(time);
        assertEquals(LocalDateTime.of(2023, 2, 28, 0, 0), lastDay);
        assertNull(TimeUtil.lastDayOfMonth(null));
    }

    @Test
    public void testSharpHourExact() {
        LocalDateTime time = LocalDateTime.of(2023, 1, 1, 10, 30, 45, 123456789);
        LocalDateTime exact = TimeUtil.sharpHourExact(time);
        assertEquals(LocalDateTime.of(2023, 1, 1, 10, 0, 0), exact);
        assertNull(TimeUtil.sharpHourExact(null));
    }
}
