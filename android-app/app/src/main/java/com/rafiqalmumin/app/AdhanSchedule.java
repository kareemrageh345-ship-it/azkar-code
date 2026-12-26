// توليد منبهات الأذان لأيام قادمة من الإعدادات المحفوظة — جافا صافية بلا أندرويد
// حتى تُختبر وحدها. يعمل دون فتح التطبيق: AlarmScheduler يحفظ الإعدادات ويعيد
// التوليد عند الإقلاع وتغيير الوقت وبعد كل أذان.
package com.rafiqalmumin.app;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.TimeZone;

public class AdhanSchedule {
    // 8 أيام تقويمية من اليوم: بعد العشاء يبقى 7 أيام كاملة قادمة على الأقل
    public static final int DAYS = 8;
    // 8 أيام × 5 صلوات × (أذان + تنبيه قبلها) = 80 كحد أقصى فعلي
    public static final int MAX_ALARMS = 120;

    public static final String[] KEYS = {"Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"};
    public static final String[] NAMES = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"};
    // فهرس كل صلاة داخل مصفوفة PrayerCalc (الشروق 1 ليس صلاة)
    private static final int[] IDX = {0, 2, 3, 4, 5};

    public static class Entry {
        public long at;
        public String kind;  // adhan | pre
        public String title;
        public String body;
        public String url;   // audio/adhan/aX.mp3 أو فارغ للتنبيه
    }

    public static class Config {
        public boolean enabled;
        public double lat;
        public double lon;
        public String timezone = "";
        public int method = 3; // افتراضي فقط إن لم يصل اختيار الويب
        public int school = 0;
        public int[] adjust = new int[6];
        public String sound = "a9";
        public int pre = 15;
        public boolean[] perEnabled = {true, true, true, true, true};
        public String[] perSound = {"default", "default", "default", "default", "default"};
        public int[] perPre = {-1, -1, -1, -1, -1}; // -1 يعني اتباع العام

        public boolean validPlace() {
            return Math.abs(lat) <= 90 && Math.abs(lon) <= 180
                    && !(Math.abs(lat - 8.8888888) < 0.000001
                         && Math.abs(lon - 7.7777777) < 0.000001);
        }

        // بصمة الإعدادات + يوم البدء: إن لم تتغير لا نلغي ونعيد إنشاء المنبهات
        public String key(long nowMs) {
            Calendar c = Calendar.getInstance(zone());
            c.setTimeInMillis(nowMs);
            StringBuilder sb = new StringBuilder();
            sb.append(enabled).append('|').append(lat).append('|').append(lon)
              .append('|').append(timezone).append('|').append(method)
              .append('|').append(school).append('|').append(sound)
              .append('|').append(pre).append('|')
              .append(c.get(Calendar.YEAR)).append('-')
              .append(c.get(Calendar.MONTH)).append('-')
              .append(c.get(Calendar.DAY_OF_MONTH));
            for (int v : adjust) sb.append('|').append(v);
            for (int i = 0; i < 5; i++) {
                sb.append('|').append(perEnabled[i]).append(',')
                  .append(perSound[i]).append(',').append(perPre[i]);
            }
            return sb.toString();
        }

        public TimeZone zone() {
            if (timezone != null && !timezone.isEmpty()) {
                TimeZone tz = TimeZone.getTimeZone(timezone);
                if (tz != null && timezone.equals(tz.getID())) return tz;
            }
            return TimeZone.getDefault();
        }
    }

    static String voicePath(String sound) {
        if ("a1".equals(sound) || "a2".equals(sound) || "a3".equals(sound)
                || "a4".equals(sound) || "a9".equals(sound)) {
            return "audio/adhan/" + sound + ".mp3";
        }
        return "audio/adhan/a9.mp3";
    }

    public static List<Entry> generate(Config cfg, long nowMs) {
        List<Entry> out = new ArrayList<>();
        if (cfg == null || !cfg.enabled || !cfg.validPlace()) return out;
        TimeZone tz = cfg.zone();
        Calendar day = Calendar.getInstance(tz);
        day.setTimeInMillis(nowMs);
        for (int d = 0; d < DAYS; d++) {
            Calendar cur = (Calendar) day.clone();
            cur.add(Calendar.DAY_OF_MONTH, d);
            int[] mins = PrayerCalc.timesAdjusted(cfg.lat, cfg.lon, cfg.method,
                    cfg.school, cur, tz, cfg.adjust);
            // خطوط العرض العالية: المغرب/العشاء قد يتجاوزان منتصف الليل
            // (دقائق أصغر من الصلاة قبلها) فيُحسبان في اليوم التالي فعليًا
            long[] epochs = new long[5];
            int prevMins = -1;
            int extraDays = 0;
            for (int i = 0; i < 5; i++) {
                if (mins[IDX[i]] < prevMins) extraDays++;
                prevMins = mins[IDX[i]];
                Calendar at = (Calendar) cur.clone();
                at.add(Calendar.DAY_OF_MONTH, extraDays);
                at.set(Calendar.HOUR_OF_DAY, mins[IDX[i]] / 60);
                at.set(Calendar.MINUTE, mins[IDX[i]] % 60);
                at.set(Calendar.SECOND, 0);
                at.set(Calendar.MILLISECOND, 0);
                epochs[i] = at.getTimeInMillis();
            }
            for (int i = 0; i < 5; i++) {
                if (!cfg.perEnabled[i]) continue;
                long epoch = epochs[i];
                String sound = (cfg.perSound[i] == null
                        || "default".equals(cfg.perSound[i]))
                        ? cfg.sound : cfg.perSound[i];
                int pre = cfg.perPre[i] >= 0 ? cfg.perPre[i] : cfg.pre;
                pre = Math.max(0, Math.min(120, pre));
                if (epoch > nowMs) {
                    Entry e = new Entry();
                    e.at = epoch;
                    e.kind = "adhan";
                    e.title = "حان وقت صلاة " + NAMES[i];
                    e.body = "الله أكبر، الله أكبر — حان الآن وقت صلاة " + NAMES[i];
                    e.url = voicePath(sound);
                    out.add(e);
                }
                if (pre > 0 && epoch - pre * 60000L > nowMs) {
                    Entry e = new Entry();
                    e.at = epoch - pre * 60000L;
                    e.kind = "pre";
                    e.title = "تنبيه قبل الصلاة";
                    e.body = "بقي نحو " + pre + " دقيقة على صلاة " + NAMES[i];
                    e.url = "";
                    out.add(e);
                }
            }
        }
        Collections.sort(out, new Comparator<Entry>() {
            @Override public int compare(Entry a, Entry b) {
                return Long.compare(a.at, b.at);
            }
        });
        if (out.size() > MAX_ALARMS) out = new ArrayList<>(out.subList(0, MAX_ALARMS));
        return out;
    }
}
