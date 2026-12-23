// ودجتات الشاشة الرئيسية: صلاة وقبلة وإمساكية وذكر اليوم
package com.rafiqalmumin.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.icu.util.IslamicCalendar;
import android.os.Build;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.util.Calendar;

public class Widgets {
    static final String PREFS = "rafiq_widgets";
    static final String KEY = "data_json";
    private static final String[] KEYS = {"Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"};
    private static final String[] NAMES = {"الفجر","الشروق","الظهر","العصر","المغرب","العشاء"};
    private static final String[] DHIKR = {
        "سبحان الله وبحمده", "لا إله إلا الله", "الله أكبر",
        "أستغفر الله العظيم", "اللهم صلِّ على محمد",
        "لا حول ولا قوة إلا بالله", "الحمد لله"};

    public static void save(Context ctx, String json) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY, json == null ? "{}" : json).apply();
        updateAll(ctx);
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

    static JSONObject data(Context ctx) {
        try {
            return new JSONObject(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .getString(KEY, "{}"));
        } catch (Exception e) { return new JSONObject(); }
    }

    static JSONObject times(Context ctx) {
        JSONObject t = data(ctx).optJSONObject("times");
        return t == null ? new JSONObject() : t;
    }

    static PendingIntent openApp(Context ctx) {
        Intent i = new Intent(ctx, MainActivity.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(ctx, 7, i, flags);
    }

    static String nextPrayer(JSONObject t) {
        Calendar now = Calendar.getInstance();
        int nowMin = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        for (int i = 0; i < KEYS.length; i++) {
            String v = t.optString(KEYS[i], "");
            if (v.length() < 5) continue;
            int min = Integer.parseInt(v.substring(0, 2)) * 60
                    + Integer.parseInt(v.substring(3, 5));
            if (min > nowMin) {
                int left = min - nowMin;
                return "الصلاة القادمة: " + NAMES[i] + " " + v
                        + " (بعد " + (left / 60) + "س " + (left % 60) + "د)";
            }
        }
        String fajr = t.optString("Fajr", "");
        return fajr.isEmpty() ? "افتح التطبيق لتحديد موقعك"
                : "الصلاة القادمة: الفجر " + fajr;
    }

    public static class PrayerWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject t = times(ctx);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < KEYS.length; i++) {
                String v = t.optString(KEYS[i], "--:--");
                sb.append(NAMES[i]).append("  ").append(v);
                if (i < KEYS.length - 1) sb.append(i % 2 == 1 ? "\n" : "    ");
            }
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_prayer);
                rv.setTextViewText(R.id.w_place, data(ctx).optString("place", ""));
                rv.setTextViewText(R.id.w_next, nextPrayer(t));
                rv.setTextViewText(R.id.w_times, sb.toString());
                rv.setOnClickPendingIntent(R.id.w_title, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
        }
    }

    public static class QiblaWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            int q = data(ctx).optInt("qibla", -1);
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_qibla);
                rv.setTextViewText(R.id.w_title, "القبلة");
                rv.setTextViewText(R.id.w_body, q < 0
                        ? "افتح التطبيق لتحديد موقعك" : q + "° من الشمال");
                rv.setOnClickPendingIntent(R.id.w_title, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
        }
    }

    public static class RamadanWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            JSONObject t = times(ctx);
            String hijri = "";
            try {
                IslamicCalendar ic = new IslamicCalendar();
                hijri = ic.get(Calendar.DAY_OF_MONTH) + " / "
                        + (ic.get(Calendar.MONTH) + 1) + " / "
                        + ic.get(Calendar.YEAR) + " هـ";
            } catch (Exception ignored) {}
            String body = hijri + "\nالإمساك " + t.optString("Fajr", "--:--")
                    + "\nالإفطار " + t.optString("Maghrib", "--:--");
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_ramadan);
                rv.setTextViewText(R.id.w_title, "إمساكية رمضان");
                rv.setTextViewText(R.id.w_body, body);
                rv.setOnClickPendingIntent(R.id.w_title, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
        }
    }

    public static class DhikrWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
            int day = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_dhikr);
                rv.setTextViewText(R.id.w_title, "ذكر اليوم");
                rv.setTextViewText(R.id.w_body, DHIKR[day % DHIKR.length]);
                rv.setOnClickPendingIntent(R.id.w_title, openApp(ctx));
                m.updateAppWidget(id, rv);
            }
        }
    }
}
