// حساب مواقيت الصلاة محليًا من الإحداثيات وطريقة الحساب (خوارزمية فلكية قياسية)
package com.rafiqalmumin.app;

import java.util.Calendar;
import java.util.TimeZone;

public class PrayerCalc {
    // ترتيب: الفجر، الشروق، الظهر، العصر، المغرب، العشاء — بالدقائق من منتصف الليل
    public static int[] times(double lat, double lon, int method, int school,
                              Calendar day, TimeZone tz) {
        double[] p = params(method); // fajrAngle, ishaAngle, ishaMinutes, maghribMinutes
        int year = day.get(Calendar.YEAR);
        int month = day.get(Calendar.MONTH) + 1;
        int date = day.get(Calendar.DAY_OF_MONTH);
        double jd = julian(year, month, date) - lon / (15.0 * 24.0);
        double tzHours = tz.getOffset(day.getTimeInMillis()) / 3600000.0;

        double fajr = sunAngleTime(jd, p[0], lat, false);
        double sunrise = sunAngleTime(jd, 0.833, lat, false);
        double dhuhr = midDay(jd);
        double asr = asrTime(jd, school == 1 ? 2 : 1, lat);
        double sunset = sunAngleTime(jd, 0.833, lat, true);
        double maghrib = sunset + p[3] / 60.0;
        double isha = p[2] > 0 ? maghrib + p[2] / 60.0
                : sunAngleTime(jd, p[1], lat, true);

        double[] t = {fajr, sunrise, dhuhr, asr, maghrib, isha};
        int[] out = new int[6];
        for (int i = 0; i < 6; i++) {
            double h = t[i] + tzHours - lon / 15.0;
            h = ((h % 24) + 24) % 24;
            out[i] = (int) Math.round(h * 60.0) % 1440;
        }
        return out;
    }

    private static double[] params(int method) {
        switch (method) {
            case 0: return new double[]{16, 14, 0, 0};      // الجعفرية
            case 1: return new double[]{18, 18, 0, 0};      // كراتشي
            case 2: return new double[]{15, 15, 0, 0};      // أمريكا الشمالية
            case 3: return new double[]{18, 17, 0, 0};      // رابطة العالم الإسلامي
            case 4: return new double[]{18.5, 0, 90, 0};    // أم القرى
            case 5: return new double[]{19.5, 17.5, 0, 0};  // المصرية
            case 7: return new double[]{17.7, 14, 0, 0};    // طهران
            case 8: return new double[]{19.5, 0, 90, 0};    // الخليج
            case 9: return new double[]{18, 17.5, 0, 0};    // الكويت
            case 10: return new double[]{18, 0, 90, 0};     // قطر
            case 11: return new double[]{20, 18, 0, 0};     // سنغافورة
            case 12: return new double[]{12, 12, 0, 0};     // فرنسا
            case 13: return new double[]{18, 17, 0, 0};     // تركيا
            case 14: return new double[]{16, 15, 0, 0};     // روسيا
            case 15: return new double[]{18, 18, 0, 0};     // رؤية الهلال
            case 16: return new double[]{18.2, 18.2, 0, 0};// دبي/الإمارات
            default: return new double[]{18, 17, 0, 0};
        }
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
        return new double[]{decl, eqt};
    }

    private static double midDay(double jd) {
        return fixHour(12 - sunPosition(jd)[1]);
    }

    private static double sunAngleTime(double jd, double angle, double lat, boolean evening) {
        double[] sp = sunPosition(jd);
        double decl = sp[0];
        double noon = fixHour(12 - sp[1]);
        double t = Math.toDegrees(Math.acos(
                (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat)))) / 15.0;
        return evening ? noon + t : noon - t;
    }

    private static double asrTime(double jd, int factor, double lat) {
        double[] sp = sunPosition(jd);
        double decl = sp[0];
        double noon = fixHour(12 - sp[1]);
        double altitude = Math.toDegrees(Math.atan(
                1.0 / (factor + Math.tan(Math.toRadians(Math.abs(lat - decl))))));
        double t = Math.toDegrees(Math.acos(
                (sin(altitude) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat)))) / 15.0;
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
