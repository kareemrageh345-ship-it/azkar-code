package com.rafiqalmumin.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** جدولة منبهات الأذان والتنبيه قبل الصلاة من مواقيت يحسبها التطبيق نفسه. */
public class AlarmScheduler {
    static final String PREFS = "rafiq_alarms";
    static final String KEY_JSON = "alarms_json";
    private static final int BASE_ID = 1000;
    private static final int MAX_ALARMS = 100;

    public static void saveAndSchedule(Context ctx, String json) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        p.edit().putString(KEY_JSON, json == null ? "[]" : json).apply();
        scheduleFromPrefs(ctx);
    }

    public static void scheduleFromPrefs(Context ctx) {
        String json = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(KEY_JSON, "[]");
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        // إلغاء كل المنبهات السابقة أولًا حتى لا تتكرر بعد تغيير الإعدادات
        for (int i = 0; i < MAX_ALARMS; i++) {
            PendingIntent pi = pendingIntent(ctx, BASE_ID + i, null);
            if (pi != null) am.cancel(pi);
        }
        try {
            JSONArray arr = new JSONArray(json);
            long now = System.currentTimeMillis();
            int id = BASE_ID;
            for (int i = 0; i < arr.length() && id < BASE_ID + MAX_ALARMS; i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                long at = o.optLong("at", 0);
                if (at <= now + 1000) continue;
                Intent intent = new Intent(ctx, AdhanReceiver.class);
                intent.putExtra("title", o.optString("title", "رفيق المؤمن"));
                intent.putExtra("body", o.optString("body", ""));
                intent.putExtra("url", o.optString("url", ""));
                intent.putExtra("kind", o.optString("kind", "pre"));
                PendingIntent pi = pendingIntent(ctx, id++, intent);
                if (pi == null) continue;
                boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
                if (exact) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                } else {
                    // بلا صلاحية الدقة: أقرب ما يسمح به الأندرويد بدل الفشل
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                }
            }
        } catch (Exception ignored) {
            // JSON تالف لا يجب أن يعطل التطبيق
        }
    }

    private static PendingIntent pendingIntent(Context ctx, int id, Intent intent) {
        if (intent == null) intent = new Intent(ctx, AdhanReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, id, intent, flags);
    }
}
