// ودجتات الشاشة الرئيسية: نسخة من صفحة الصلاة، أرقام حقيقية تتحدث خارج التطبيق
package com.rafiqalmumin.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.icu.util.IslamicCalendar;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

public class Widgets {
    static final String PREFS = "rafiq_widgets";
    static final String KEY = "data_json";
    private static final String[] KEYS = {"Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"};
    private static final String[] NAMES = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    private static final String[] HIJRI_MONTHS = {
        "محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
        "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"};
    private static final String[] WEEKDAYS = {
        "", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"};
    private static final String[] DHIKR = {
        "سبحان الله وبحمده", "لا إله إلا الله", "الله أكبر",
        "أستغفر الله العظيم وأتوب إليه", "اللهم صلِّ وسلم على نبينا محمد",
        "لا حول ولا قوة إلا بالله", "الحمد لله حمدًا كثيرًا طيبًا مباركًا فيه",
        "رضيت بالله ربًا وبالإسلام دينًا وبمحمد ﷺ نبيًا"};
    private static final int[] SCENES = {
        R.drawable.widget_scene_00, R.drawable.widget_scene_01, R.drawable.widget_scene_02,
        R.drawable.widget_scene_03, R.drawable.widget_scene_04, R.drawable.widget_scene_05,
        R.drawable.widget_scene_06, R.drawable.widget_scene_07, R.drawable.widget_scene_08,
        R.drawable.widget_scene_09, R.drawable.widget_scene_10, R.drawable.widget_scene_11,
        R.drawable.widget_scene_12, R.drawable.widget_scene_13, R.drawable.widget_scene_14,
        R.drawable.widget_scene_15};
    private static final int[] CELL = {
        R.id.w_cell_0, R.id.w_cell_1, R.id.w_cell_2,
        R.id.w_cell_3, R.id.w_cell_4, R.id.w_cell_5};
    private static final int[] CELL_NAME = {
        R.id.w_name_0, R.id.w_name_1, R.id.w_name_2,
        R.id.w_name_3, R.id.w_name_4, R.id.w_name_5};
    private static final int[] CELL_TIME = {
        R.id.w_time_0, R.id.w_time_1, R.id.w_time_2,
        R.id.w_time_3, R.id.w_time_4, R.id.w_time_5};

    public static void save(Context ctx, String json) {
        if (json == null || json.length() < 10) return;
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY, json).apply();
        updateAll(ctx);
        scheduleTick(ctx);
    }

    public static void updateAll(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        Class<?>[] types = {PrayerWidget.class, QiblaWidget.class,
                RamadanWidget.class, DhikrWidget.class};
        for (Class<?> t : types) {
            int[] ids = m.getAppWidgetIds(new ComponentName(ctx, t));
            for (int id : ids) {
                try {
                    AppWidgetProvider p = (AppWidgetProvider) t.newInstance();
                    p.onUpdate(ctx, m, new int[]{id});
                } catch (Exception ignored) {}
            }
        }
    }

    private static PendingIntent tickIntent(Context ctx) {
        Intent i = new Intent(ctx, WidgetTickReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, 4242, i, flags);
    }

    public static void cancelTick(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try { am.cancel(tickIntent(ctx)); } catch (Exception ignored) {}
    }

    // تحديث كل دقيقة خارج التطبيق حتى تتبدل الصلاة التالية والخلفية في وقتها —
    // فقط إن وُجد ودجت فعلًا؛ بلا ودجت لا إيقاظ كل دقيقة للأبد
    public static void scheduleTick(Context ctx) {
        if (!anyWidget(ctx)) { cancelTick(ctx); return; }
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = tickIntent(ctx);
        long now = System.currentTimeMillis();
        // العدّاد نفسه يعد بالثانية داخل اللانشر، فنوقظ التطبيق مرة كل دقيقة فقط
        long next = (now / 60000L + 1) * 60000L + 400;
        try {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
        } catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); }
            catch (Exception ignored) {}
        }
    }

    static JSONObject data(Context ctx) {
        try {
            return new JSONObject(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .getString(KEY, "{}"));
        } catch (Exception e) { return new JSONObject(); }
    }

    static boolean hasPlace(JSONObject d) {
        return d.has("lat") && d.has("lon")
                && Math.abs(d.optDouble("lat", 999)) <= 90
                && Math.abs(d.optDouble("lon", 999)) <= 180;
    }

    static TimeZone zone(JSONObject d) {
        String z = d.optString("timezone", "");
        if (!z.isEmpty()) {
            TimeZone tz = TimeZone.getTimeZone(z);
            if (tz != null && z.equals(tz.getID())) return tz;
        }
        return TimeZone.getDefault();
    }

    // مواقيت يوم معين بالدقائق: من بيانات التطبيق الدقيقة إن كانت لليوم نفسه، وإلا حساب محلي
    static int[] dayMinutes(JSONObject d, Calendar day) {
        String iso = String.format(Locale.US, "%04d-%02d-%02d",
                day.get(Calendar.YEAR), day.get(Calendar.MONTH) + 1,
                day.get(Calendar.DAY_OF_MONTH));
        if (iso.equals(d.optString("dateISO", ""))) {
            JSONObject t = d.optJSONObject("times");
            if (t != null) {
                int[] out = new int[6];
                boolean ok = true;
                for (int i = 0; i < 6; i++) {
                    String v = t.optString(KEYS[i], "");
                    if (v.length() < 5) { ok = false; break; }
                    try {
                        out[i] = Integer.parseInt(v.substring(0, 2)) * 60
                                + Integer.parseInt(v.substring(3, 5));
                    } catch (Exception e) { ok = false; break; }
                }
                if (ok) return applyAdjust(d, out);
            }
        }
        if (!hasPlace(d)) return null;
        return PrayerCalc.timesAdjusted(d.optDouble("lat"), d.optDouble("lon"),
                d.optInt("method", 3), d.optInt("school", 0), day, zone(d),
                adjustOf(d));
    }

    static int[] adjustOf(JSONObject d) {
        int[] adj = new int[6];
        JSONObject a = d.optJSONObject("adjust");
        if (a != null) {
            for (int i = 0; i < 6; i++) adj[i] = a.optInt(KEYS[i], 0);
        }
        return adj;
    }

    static int[] applyAdjust(JSONObject d, int[] mins) {
        int[] adj = adjustOf(d);
        int[] out = new int[6];
        for (int i = 0; i < 6; i++) {
            int v = Math.max(-30, Math.min(30, adj[i]));
            out[i] = ((mins[i] + v) % 1440 + 1440) % 1440;
        }
        return out;
    }

    static long epochOf(Calendar day, int minutes) {
        Calendar c = (Calendar) day.clone();
        c.set(Calendar.HOUR_OF_DAY, minutes / 60);
        c.set(Calendar.MINUTE, minutes % 60);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    // أوقات اليوم كطوابع زمنية متصاعدة: مغرب/عشاء خطوط العرض العالية قد
    // يتجاوزان منتصف الليل فيقعان فعليًا في اليوم التالي
    static long[] dayEpochs(Calendar day, int[] mins) {
        long[] out = new long[6];
        int prev = -1;
        int extra = 0;
        for (int i = 0; i < 6; i++) {
            if (mins[i] < prev) extra++;
            prev = mins[i];
            Calendar c = (Calendar) day.clone();
            c.add(Calendar.DAY_OF_MONTH, extra);
            out[i] = epochOf(c, mins[i]);
        }
        return out;
    }

    static class Next {
        int index; long epoch; int[] today;
    }

    static Next nextPrayer(JSONObject d) {
        TimeZone tz = zone(d);
        Calendar now = Calendar.getInstance(tz);
        int[] today = dayMinutes(d, now);
        if (today == null) return null;
        Next n = new Next();
        n.today = today;
        long nowMs = System.currentTimeMillis();
        long[] epochs = dayEpochs(now, today);
        for (int i = 0; i < 6; i++) {
            if (i == 1) continue; // الشروق ليس صلاة
            if (epochs[i] > nowMs) { n.index = i; n.epoch = epochs[i]; return n; }
        }
        Calendar tomorrow = (Calendar) now.clone();
        tomorrow.add(Calendar.DAY_OF_MONTH, 1);
        int[] tm = dayMinutes(d, tomorrow);
        n.index = 0;
        n.epoch = epochOf(tomorrow, tm == null ? today[0] : tm[0]);
        return n;
    }

    static String fmt(int minutes) {
        int h = minutes / 60, m = minutes % 60;
        String suffix = h < 12 ? "ص" : "م";
        int h12 = h % 12 == 0 ? 12 : h % 12;
        return h12 + ":" + String.format(Locale.US, "%02d", m) + " " + suffix;
    }

    static String hijriToday(JSONObject d) {
        try {
            IslamicCalendar ic = new IslamicCalendar(
                    android.icu.util.TimeZone.getTimeZone(zone(d).getID()));
            Calendar now = Calendar.getInstance(zone(d));
            return WEEKDAYS[now.get(Calendar.DAY_OF_WEEK)] + "، "
                    + ic.get(Calendar.DAY_OF_MONTH) + " "
                    + HIJRI_MONTHS[ic.get(Calendar.MONTH)] + " "
                    + ic.get(Calendar.YEAR) + " هـ";
        } catch (Exception e) { return ""; }
    }

    static int sceneToday() {
        int day = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
        return SCENES[day % SCENES.length];
    }

    static PendingIntent openApp(Context ctx) {
        Intent i = new Intent(ctx, MainActivity.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(ctx, 7, i, flags);
    }

    static String countdownText(long targetEpoch) {
        long diff = Math.max(0, (targetEpoch - System.currentTimeMillis()) / 1000);
        return String.format(Locale.US, "%d:%02d:%02d",
                diff / 3600, (diff % 3600) / 60, diff % 60);
    }

    // عدّاد النظام داخل الودجت: اللانشر نفسه ينقّصه ثانية بثانية بلا إيقاظ التطبيق،
    // وخط العدّاد يرسم الأرقام العربية المشرقية بشكل الأرقام الإنجليزية دائمًا
    static void setCountdown(RemoteViews rv, int viewId, long targetEpoch) {
        long remain = Math.max(0, targetEpoch - System.currentTimeMillis());
        rv.setChronometer(viewId, SystemClock.elapsedRealtime() + remain, null, true);
        rv.setChronometerCountDown(viewId, true);
    }

    // نبضة كل دقيقة: تحديث كامل لتبديل الصلاة التالية والخلفية وإعادة ضبط العدّاد
    public static void tick(Context ctx) {
        if (!anyWidget(ctx)) { cancelTick(ctx); return; }
        updateAll(ctx);
        scheduleTick(ctx);
    }

    // حُذف آخر ودجت: أوقف سلسلة النبض (onDeleted قد تسبق تحديث القائمة،
    // فنطرح المحذوف من العدد)
    static void onWidgetsRemoved(Context ctx, int removedCount) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        Class<?>[] types = {PrayerWidget.class, QiblaWidget.class,
                RamadanWidget.class, DhikrWidget.class};
        int total = 0;
        for (Class<?> t : types) {
            total += m.getAppWidgetIds(new ComponentName(ctx, t)).length;
        }
        if (total - removedCount <= 0) cancelTick(ctx);
    }

    static long ramadanTarget(JSONObject d) {
        TimeZone tz = zone(d);
        Calendar now = Calendar.getInstance(tz);
        int[] today = dayMinutes(d, now);
        if (today == null) return System.currentTimeMillis();
        long nowMs = System.currentTimeMillis();
        long[] epochs = dayEpochs(now, today);
        if (nowMs < epochs[0]) return epochs[0];
        if (nowMs < epochs[4]) return epochs[4];
        Calendar tm = (Calendar) now.clone();
        tm.add(Calendar.DAY_OF_MONTH, 1);
        int[] t2 = dayMinutes(d, tm);
        return epochOf(tm, t2 == null ? today[0] : t2[0]);
    }

    static boolean anyWidget(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        Class<?>[] types = {PrayerWidget.class, QiblaWidget.class,
                RamadanWidget.class, DhikrWidget.class};
        for (Class<?> t : types) {
            if (m.getAppWidgetIds(new ComponentName(ctx, t)).length > 0) return true;
        }
        return false;
    }

    public static class PrayerWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject d = data(ctx);
            Next next = nextPrayer(d);
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_prayer);
                rv.setImageViewResource(R.id.w_bg, sceneToday());
                rv.setTextViewText(R.id.w_hijri, hijriToday(d));
                if (next == null) {
                    rv.setTextViewText(R.id.w_next_name, "رفيق المؤمن");
                    rv.setTextViewText(R.id.w_next_time, "");
                    rv.setTextViewText(R.id.w_count_label, "افتح التطبيق مرة لتحديد موقعك");
                    for (int i = 0; i < 6; i++) {
                        rv.setTextViewText(CELL_NAME[i], NAMES[i]);
                        rv.setTextViewText(CELL_TIME[i], "--:--");
                    }
                } else {
                    rv.setTextViewText(R.id.w_next_name, NAMES[next.index]);
                    rv.setTextViewText(R.id.w_next_time, fmt(next.today[next.index] == 0
                            ? 0 : minutesOf(d, next)));
                    rv.setTextViewText(R.id.w_count_label, "متبقي على الأذان");
                    setCountdown(rv, R.id.w_countdown, next.epoch);
                    for (int i = 0; i < 6; i++) {
                        rv.setTextViewText(CELL_NAME[i], NAMES[i]);
                        rv.setTextViewText(CELL_TIME[i], fmt(next.today[i]));
                        boolean isNext = i == next.index;
                        rv.setInt(CELL[i], "setBackgroundResource",
                                isNext ? R.drawable.widget_cell_next : R.drawable.widget_cell);
                        rv.setTextColor(CELL_NAME[i],
                                isNext ? Color.parseColor("#3A2A05") : Color.WHITE);
                        rv.setTextColor(CELL_TIME[i],
                                isNext ? Color.parseColor("#3A2A05") : Color.WHITE);
                    }
                }
                rv.setOnClickPendingIntent(R.id.w_root, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
            scheduleTick(ctx);
        }

        @Override public void onDeleted(Context ctx, int[] ids) {
            onWidgetsRemoved(ctx, ids == null ? 0 : ids.length);
        }
        @Override public void onDisabled(Context ctx) {
            if (!anyWidget(ctx)) cancelTick(ctx);
        }

        private int minutesOf(JSONObject d, Next next) {
            Calendar c = Calendar.getInstance(zone(d));
            c.setTimeInMillis(next.epoch);
            return c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE);
        }
    }

    public static class QiblaWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject d = data(ctx);
            double q = hasPlace(d)
                    ? PrayerCalc.qibla(d.optDouble("lat"), d.optDouble("lon")) : -1;
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_qibla);
                rv.setImageViewResource(R.id.w_bg, sceneToday());
                if (q < 0) {
                    rv.setTextViewText(R.id.w_body, "افتح التطبيق مرة لتحديد موقعك");
                } else {
                    rv.setImageViewBitmap(R.id.w_compass, compassBitmap(q));
                    rv.setTextViewText(R.id.w_body,
                            Math.round(q) + "° من الشمال");
                }
                rv.setOnClickPendingIntent(R.id.w_root, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
            scheduleTick(ctx);
        }
        @Override public void onDeleted(Context ctx, int[] ids) {
            onWidgetsRemoved(ctx, ids == null ? 0 : ids.length);
        }
        @Override public void onDisabled(Context ctx) {
            if (!anyWidget(ctx)) cancelTick(ctx);
        }
    }

    static Bitmap compassBitmap(double qiblaDeg) {
        int size = 420;
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float cx = size / 2f, cy = size / 2f, r = size / 2f - 14;
        p.setColor(Color.argb(70, 4, 51, 46));
        p.setStyle(Paint.Style.FILL);
        c.drawCircle(cx, cy, r, p);
        p.setColor(Color.parseColor("#E8C766"));
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(4);
        c.drawCircle(cx, cy, r, p);
        p.setStrokeWidth(2);
        for (int deg = 0; deg < 360; deg += 15) {
            double rad = Math.toRadians(deg - 90);
            float inner = deg % 90 == 0 ? r - 34 : r - 20;
            c.drawLine(cx + (float) Math.cos(rad) * inner, cy + (float) Math.sin(rad) * inner,
                    cx + (float) Math.cos(rad) * (r - 8), cy + (float) Math.sin(rad) * (r - 8), p);
        }
        p.setStyle(Paint.Style.FILL);
        p.setColor(Color.WHITE);
        p.setTextSize(40);
        p.setTextAlign(Paint.Align.CENTER);
        p.setFakeBoldText(true);
        c.drawText("ش", cx, cy - r + 62, p);
        c.drawText("ج", cx, cy + r - 34, p);
        c.drawText("ق", cx + r - 42, cy + 14, p);
        c.drawText("غ", cx - r + 42, cy + 14, p);
        // إبرة القبلة الذهبية
        c.save();
        c.rotate((float) qiblaDeg, cx, cy);
        Path needle = new Path();
        needle.moveTo(cx, cy - r + 56);
        needle.lineTo(cx + 24, cy + 30);
        needle.lineTo(cx, cy + 6);
        needle.lineTo(cx - 24, cy + 30);
        needle.close();
        p.setColor(Color.parseColor("#E8C766"));
        c.drawPath(needle, p);
        c.restore();
        p.setColor(Color.parseColor("#0B4F45"));
        c.drawCircle(cx, cy, 18, p);
        p.setColor(Color.parseColor("#E8C766"));
        c.drawCircle(cx, cy, 10, p);
        return bmp;
    }

    public static class RamadanWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject d = data(ctx);
            TimeZone tz = zone(d);
            Calendar now = Calendar.getInstance(tz);
            int[] today = dayMinutes(d, now);
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_ramadan);
                rv.setImageViewResource(R.id.w_bg, sceneToday());
                rv.setTextViewText(R.id.w_hijri, hijriToday(d));
                if (today == null) {
                    rv.setTextViewText(R.id.w_body, "افتح التطبيق مرة لتحديد موقعك");
                } else {
                    long[] epochs = dayEpochs(now, today);
                    long fajr = epochs[0];
                    long maghrib = epochs[4];
                    long nowMs = System.currentTimeMillis();
                    String label;
                    long target;
                    if (nowMs < fajr) { label = "متبقي على الإمساك"; target = fajr; }
                    else if (nowMs < maghrib) { label = "متبقي على الإفطار"; target = maghrib; }
                    else {
                        Calendar tm = (Calendar) now.clone();
                        tm.add(Calendar.DAY_OF_MONTH, 1);
                        int[] t2 = dayMinutes(d, tm);
                        label = "متبقي على إمساك الغد";
                        target = epochOf(tm, t2 == null ? today[0] : t2[0]);
                    }
                    rv.setTextViewText(R.id.w_body,
                            "الإمساك " + fmt(today[0]) + "   ·   الإفطار " + fmt(today[4]));
                    rv.setTextViewText(R.id.w_count_label, label);
                    setCountdown(rv, R.id.w_countdown, target);
                }
                rv.setOnClickPendingIntent(R.id.w_root, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
            scheduleTick(ctx);
        }
        @Override public void onDeleted(Context ctx, int[] ids) {
            onWidgetsRemoved(ctx, ids == null ? 0 : ids.length);
        }
        @Override public void onDisabled(Context ctx) {
            if (!anyWidget(ctx)) cancelTick(ctx);
        }
    }

    public static class DhikrWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject d = data(ctx);
            int day = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_dhikr);
                rv.setImageViewResource(R.id.w_bg, sceneToday());
                rv.setTextViewText(R.id.w_hijri, hijriToday(d));
                rv.setTextViewText(R.id.w_body, DHIKR[day % DHIKR.length]);
                rv.setOnClickPendingIntent(R.id.w_root, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
            scheduleTick(ctx);
        }
        @Override public void onDeleted(Context ctx, int[] ids) {
            onWidgetsRemoved(ctx, ids == null ? 0 : ids.length);
        }
        @Override public void onDisabled(Context ctx) {
            if (!anyWidget(ctx)) cancelTick(ctx);
        }
    }
}
