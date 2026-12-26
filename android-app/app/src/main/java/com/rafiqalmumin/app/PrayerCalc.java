// حساب مواقيت الصلاة محليًا من الإحداثيات وطريقة الحساب (خوارزمية فلكية قياسية)
// مرآة لحساب الويب localCalc: قاعدة خطوط العرض العالية (زاوية/60 من الليل)،
// وعشاء أم القرى في رمضان +120 دقيقة، وطرق 0..23 بإزاحاتها.
package com.rafiqalmumin.app;

import java.util.Calendar;
import java.util.TimeZone;

public class PrayerCalc {
    // ترتيب: الفجر، الشروق، الظهر، العصر، المغرب، العشاء — بالدقائق من منتصف الليل
    public static int[] times(double lat, double lon, int method, int school,
                              Calendar day, TimeZone tz) {
        double[] h = computeHours(lat, lon, method, school, day, tz);
        int[] out = new int[6];
        for (int i = 0; i < 6; i++) {
            out[i] = (int) Math.round(fixHour(h[i]) * 60.0) % 1440;
        }
        return out;
    }

    // مثل times مع تعديلات المستخدم بالدقائق لكل صلاة (قد تكون null)
    public static int[] timesAdjusted(double lat, double lon, int method, int school,
                                      Calendar day, TimeZone tz, int[] adjust) {
        int[] out = times(lat, lon, method, school, day, tz);
        if (adjust != null) {
            for (int i = 0; i < 6 && i < adjust.length; i++) {
                int v = Math.max(-30, Math.min(30, adjust[i]));
                out[i] = ((out[i] + v) % 1440 + 1440) % 1440;
            }
        }
        return out;
    }

    private static double[] computeHours(double lat, double lon, int method,
                                         int school, Calendar day, TimeZone tz) {
        // يوم/ليل قطبي: الشمس لا تشرق أو لا تغرب فلا يوجد شروق/غروب حقيقي.
        // لا نخترع 00:00؛ نقرّب خط العرض نحو خط الاستواء خطوة خطوة (أقرب بلد
        // تظهر فيه الشمس وتغرب في اليوم نفسه) حتى يصبح الحساب ممكنًا.
        double useLat = Math.max(-89.0, Math.min(89.0, lat));
        for (int i = 0; i < 200; i++) {
            double[] h = computeAtLatitude(useLat, lon, method, school, day, tz);
            if (h != null) return h;
            if (Math.abs(useLat) < 0.5) break;
            useLat -= Math.signum(useLat) * 0.5;
        }
        // لا يحدث عمليًا (عند خط الاستواء الحساب ممكن دائمًا)، لكن لا نرجع أصفارًا
        double[] h = computeAtLatitude(0, lon, method, school, day, tz);
        return h != null ? h : new double[]{5, 6, 12, 15, 18, 19.5};
    }

    // null إن لم تشرق/تغرب الشمس أو تعذّر العصر عند هذا خط العرض في هذا اليوم
    private static double[] computeAtLatitude(double lat, double lon, int method,
                                              int school, Calendar day, TimeZone tz) {
        double[] p = params(method);
        // p: fajrAngle, ishaAngle, ishaMinutes, maghribMinutes, maghribAngle
        int year = day.get(Calendar.YEAR);
        int month = day.get(Calendar.MONTH) + 1;
        int date = day.get(Calendar.DAY_OF_MONTH);
        double jd = julian(year, month, date) - lon / (15.0 * 24.0);
        double tzHours = tz.getOffset(day.getTimeInMillis()) / 3600000.0;
        double shift = tzHours - lon / 15.0;

        Double sunrise = sunAngleTime(jd, 0.833, lat, false);
        Double sunset = sunAngleTime(jd, 0.833, lat, true);
        if (sunrise == null || sunset == null) return null;
        double night = fixHour(sunrise - sunset);
        double dhuhr = midDay(jd);
        Double asr = asrTime(jd, school == 1 ? 2 : 1, lat);
        if (asr == null) return null;

        double fajr = highLatitude(sunAngleTime(jd, p[0], lat, false), p[0], true, sunrise, night);
        double maghrib = p[4] > 0
                ? highLatitude(sunAngleTime(jd, p[4], lat, true), p[4], false, sunset, night)
                : sunset + p[3] / 60.0;
        double isha;
        if (p[2] > 0) {
            double mins = p[2];
            // أم القرى (4): العشاء بعد المغرب بساعة ونصف، وفي رمضان بساعتين
            if (method == 4 && isRamadan(year, month, date)) mins = 120;
            isha = maghrib + mins / 60.0;
        } else {
            isha = highLatitude(sunAngleTime(jd, p[1], lat, true), p[1], false, sunset, night);
        }

        double[] t = {fajr, sunrise, dhuhr, asr, maghrib, isha};
        int[] off = offsets(method);
        for (int i = 0; i < 6; i++) t[i] += shift + off[i] / 60.0;
        return t;
    }

    // قاعدة الويب نفسها: إن غاب وقت الزاوية أو ابتعد عن الشروق/الغروب أكثر من
    // (الزاوية/60) من طول الليل، يُؤخذ عند ذلك الحد
    private static double highLatitude(Double time, double angle, boolean morning,
                                       double base, double night) {
        double portion = angle / 60.0 * night;
        if (time == null) return morning ? base - portion : base + portion;
        double diff = morning ? fixHour(base - time) : fixHour(time - base);
        return diff > portion ? (morning ? base - portion : base + portion) : time;
    }

    private static double[] params(int method) {
        // fajrAngle, ishaAngle, ishaMinutes, maghribMinutes, maghribAngle
        switch (method) {
            case 0: return new double[]{16, 14, 0, 0, 4};      // الجعفرية
            case 1: return new double[]{18, 18, 0, 0, 0};      // كراتشي
            case 2: return new double[]{15, 15, 0, 0, 0};      // أمريكا الشمالية
            case 3: return new double[]{18, 17, 0, 0, 0};      // رابطة العالم الإسلامي
            case 4: return new double[]{18.5, 0, 90, 0, 0};    // أم القرى
            case 5: return new double[]{19.5, 17.5, 0, 0, 0};  // المصرية
            case 7: return new double[]{17.7, 14, 0, 0, 4.5};  // طهران
            case 8: return new double[]{19.5, 0, 90, 0, 0};    // الخليج
            case 9: return new double[]{18, 17.5, 0, 0, 0};    // الكويت
            case 10: return new double[]{18, 0, 90, 0, 0};     // قطر
            case 11: return new double[]{20, 18, 0, 0, 0};     // سنغافورة
            case 12: return new double[]{12, 12, 0, 0, 0};     // فرنسا
            case 13: return new double[]{18, 17, 0, 0, 0};     // تركيا
            case 14: return new double[]{16, 15, 0, 0, 0};     // روسيا
            case 15: return new double[]{18, 18, 0, 0, 0};     // رؤية الهلال
            case 16: return new double[]{18.2, 18.2, 0, 0, 0};// دبي/الإمارات
            case 17: return new double[]{20, 18, 0, 0, 0};     // ماليزيا
            case 18: return new double[]{18, 18, 0, 0, 0};     // تونس
            case 19: return new double[]{18, 17, 0, 0, 0};     // الجزائر
            case 20: return new double[]{20, 18, 0, 0, 0};     // إندونيسيا
            case 21: return new double[]{19, 17, 0, 0, 0};     // المغرب
            case 22: return new double[]{18, 0, 77, 3, 0};     // لشبونة
            case 23: return new double[]{18, 18, 0, 5, 0};     // الأردن
            // الافتراضي 3 (رابطة العالم الإسلامي) فقط إن لم يصل اختيار الويب
            default: return new double[]{18, 17, 0, 0, 0};
        }
    }

    private static int[] offsets(int method) {
        // Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha — كما في الويب
        switch (method) {
            case 13: return new int[]{0, -7, 5, 4, 7, 0};
            case 16: return new int[]{0, 0, 3, 0, 3, 0};
            case 21: return new int[]{0, 0, 5, 0, 5, 0};
            case 22: return new int[]{0, 0, 5, 0, 0, 0};
            default: return new int[6];
        }
    }

    // رمضان بتقويم أم القرى: HijrahDate (أندرويد 26+) عبر الانعكاس حتى لا
    // ينكسر minSdk 24، وبديله التقويم الهجري الحسابي (tabular) للأقدم
    static boolean isRamadan(int year, int month, int date) {
        try {
            Class<?> localDate = Class.forName("java.time.LocalDate");
            Object ld = localDate.getMethod("of", int.class, int.class, int.class)
                    .invoke(null, year, month, date);
            Class<?> hijrah = Class.forName("java.time.chrono.HijrahDate");
            Class<?> temporal = Class.forName("java.time.temporal.TemporalAccessor");
            Object hd = hijrah.getMethod("from", temporal).invoke(null, ld);
            Object m = hd.getClass().getMethod("getMonthValue").invoke(hd);
            return ((Integer) m).intValue() == 9;
        } catch (Throwable ignored) {
            return tabularHijriMonth(year, month, date) == 9;
        }
    }

    // التقويم الهجري الحسابي المدني: قد يختلف عن أم القرى بيوم قرب الحدود
    static int tabularHijriMonth(int year, int month, int date) {
        long jd = julianDayNumber(year, month, date);
        long days = jd - 1948440L; // 1 محرم 1 هـ (مدني)
        long cycle = days / 10631L;
        long rem = days - cycle * 10631L;
        int hy = 1;
        while (true) {
            int yearLen = ((11L * (hy + cycle * 30) + 14) % 30) < 11 ? 355 : 354;
            if (rem < yearLen) break;
            rem -= yearLen;
            hy++;
        }
        int hm = 1;
        while (hm <= 12) {
            int monthLen = (hm % 2 == 1) ? 30 : 29;
            if (hm == 12 && ((11L * (hy + cycle * 30) + 14) % 30) < 11) monthLen = 30;
            if (rem < monthLen) break;
            rem -= monthLen;
            hm++;
        }
        return Math.min(hm, 12);
    }

    private static long julianDayNumber(int y, int m, int d) {
        int a = (14 - m) / 12;
        int y2 = y + 4800 - a;
        int m2 = m + 12 * a - 3;
        return d + (153L * m2 + 2) / 5 + 365L * y2 + y2 / 4 - y2 / 100 + y2 / 400 - 32045L;
    }

    private static double julian(int y, int m, int d) {
        if (m <= 2) { y -= 1; m += 12; }
        double a = Math.floor(y / 100.0);
        double b = 2 - a + Math.floor(a / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
    }

    private static double[] sunPosition(double jd) {
        double d = jd - 2451545.0;
        double g = fixAngle(357.529 + 0.98560028 * d);
        double q = fixAngle(280.459 + 0.98564736 * d);
        double l = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
        double e = 23.439 - 0.00000036 * d;
        double decl = Math.toDegrees(Math.asin(sin(e) * sin(l)));
        double ra = Math.toDegrees(Math.atan2(cos(e) * sin(l), cos(l))) / 15.0;
        ra = ((ra % 24) + 24) % 24;
        double eqt = q / 15.0 - ra;
        if (eqt > 12) eqt -= 24;
        if (eqt < -12) eqt += 24;
        return new double[]{decl, eqt};
    }

    private static double midDay(double jd) {
        return fixHour(12 - sunPosition(jd)[1]);
    }

    // null إن كانت الشمس لا تبلغ هذه الزاوية اليوم (لا acos خارج [-1,1])
    private static Double sunAngleTime(double jd, double angle, double lat, boolean evening) {
        double[] sp = sunPosition(jd);
        double decl = sp[0];
        double noon = fixHour(12 - sp[1]);
        double cosH = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
        if (cosH < -1 || cosH > 1) return null;
        double t = Math.toDegrees(Math.acos(cosH)) / 15.0;
        return evening ? noon + t : noon - t;
    }

    private static Double asrTime(double jd, int factor, double lat) {
        double[] sp = sunPosition(jd);
        double decl = sp[0];
        double noon = fixHour(12 - sp[1]);
        double altitude = Math.toDegrees(Math.atan(
                1.0 / (factor + Math.tan(Math.toRadians(Math.abs(lat - decl))))));
        double cosH = (sin(altitude) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
        if (cosH < -1 || cosH > 1) return null;
        double t = Math.toDegrees(Math.acos(cosH)) / 15.0;
        return noon + t;
    }

    private static double sin(double deg) { return Math.sin(Math.toRadians(deg)); }
    private static double cos(double deg) { return Math.cos(Math.toRadians(deg)); }
    private static double fixAngle(double a) { a %= 360; return a < 0 ? a + 360 : a; }
    private static double fixHour(double h) { h %= 24; return h < 0 ? h + 24 : h; }

    public static double qibla(double lat, double lon) {
        double kaabaLat = Math.toRadians(21.4225);
        double kaabaLon = Math.toRadians(39.8262);
        double phi = Math.toRadians(lat);
        double dLon = kaabaLon - Math.toRadians(lon);
        double y = Math.sin(dLon);
        double x = Math.cos(phi) * Math.tan(kaabaLat) - Math.sin(phi) * Math.cos(dLon);
        return (Math.toDegrees(Math.atan2(y, x)) + 360) % 360;
    }
}
