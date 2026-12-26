// منبهات الأذان: تُحفظ الإعدادات ويولّد أندرويد نفسه 8 أيام قادمة،
// فلا يتوقف الأذان إن لم يُفتح التطبيق. لا إعادة إنشاء إن لم تتغير البصمة.
package com.rafiqalmumin.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class AlarmScheduler {
    static final String PREFS = "rafiq_alarms";
    static final String KEY_CONFIG = "adhan_config_json";
    static final String KEY_JSON = "alarms_json"; // صيغة قديمة: قائمة جاهزة
    private static final String KEY_SCHEDULED = "scheduled_key";
    private static final int BASE_ID = 1000;
    private static final int MAX_ALARMS = AdhanSchedule.MAX_ALARMS;

    // إعدادات كاملة من الويب (مكان + طريقة + مذهب + تعديلات + أذان لكل صلاة)
    public static void saveConfigAndSchedule(Context ctx, String json) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putString(KEY_CONFIG, json == null ? "{}" : json)
                .remove(KEY_JSON)
                .apply();
        scheduleFromPrefs(ctx, false);
    }

    // توافق خلفي: قائمة منبهات جاهزة بصيغة [{at,kind,title,body,url}]
    public static void saveAndSchedule(Context ctx, String json) {
        if (json != null && json.trim().startsWith("{")) {
            saveConfigAndSchedule(ctx, json);
            return;
        }
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putString(KEY_JSON, json == null ? "[]" : json)
                .remove(KEY_CONFIG)
                .apply();
        scheduleFromPrefs(ctx, false);
    }

    public static void scheduleFromPrefs(Context ctx) {
        scheduleFromPrefs(ctx, false);
    }

    // force عند الإقلاع/تغيير الوقت أو المنطقة: المنبهات ضاعت أو أوقاتها بطلت
    public static void scheduleFromPrefs(Context ctx, boolean force) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        long now = System.currentTimeMillis();

        List<AdhanSchedule.Entry> entries;
        String key;
        String configJson = p.getString(KEY_CONFIG, null);
        if (configJson != null) {
            AdhanSchedule.Config cfg = parseConfig(configJson);
            entries = AdhanSchedule.generate(cfg, now);
            key = "cfg|" + cfg.key(now) + "|" + exact;
        } else {
            entries = parseLegacy(p.getString(KEY_JSON, "[]"), now);
            StringBuilder sb = new StringBuilder("legacy|").append(exact);
            for (AdhanSchedule.Entry e : entries) {
                sb.append('|').append(e.at).append(',').append(e.kind)
                  .append(',').append(e.url);
            }
            key = sb.toString();
        }

        // نفس الإعدادات ونفس اليوم: المنبهات القائمة صحيحة، لا إلغاء ولا إعادة
        if (!force && key.equals(p.getString(KEY_SCHEDULED, ""))) return;

        for (int i = 0; i < MAX_ALARMS; i++) {
            PendingIntent pi = pendingIntent(ctx, BASE_ID + i, null);
            if (pi != null) am.cancel(pi);
        }
        int id = BASE_ID;
        for (AdhanSchedule.Entry e : entries) {
            if (id >= BASE_ID + MAX_ALARMS) break;
            Intent intent = new Intent(ctx, AdhanReceiver.class);
            intent.putExtra("title", e.title);
            intent.putExtra("body", e.body);
            intent.putExtra("url", e.url);
            intent.putExtra("kind", e.kind);
            PendingIntent pi = pendingIntent(ctx, id++, intent);
            if (pi == null) continue;
            try {
                if (exact) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, e.at, pi);
                } else {
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, e.at, pi);
                }
            } catch (Exception ignored) {
                try { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, e.at, pi); }
                catch (Exception ignored2) {}
            }
        }
        p.edit().putString(KEY_SCHEDULED, key).apply();
    }

    static AdhanSchedule.Config parseConfig(String json) {
        AdhanSchedule.Config cfg = new AdhanSchedule.Config();
        try {
            JSONObject o = new JSONObject(json);
            JSONObject adhan = o.optJSONObject("adhan");
            if (adhan == null) adhan = o;
            cfg.enabled = adhan.optBoolean("enabled", false);
            cfg.lat = o.optDouble("lat", 999);
            cfg.lon = o.optDouble("lon", 999);
            cfg.timezone = o.optString("timezone", "");
            // طريقة الويب المختارة تفوز دائمًا؛ 3 افتراضي فقط إن غابت
            cfg.method = o.has("method") ? o.optInt("method", 3) : 3;
            cfg.school = o.optInt("school", 0) == 1 ? 1 : 0;
            JSONObject adj = o.optJSONObject("adjust");
            String[] keys = {"Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"};
            if (adj != null) {
                for (int i = 0; i < 6; i++) cfg.adjust[i] = adj.optInt(keys[i], 0);
            }
            cfg.sound = adhan.optString("sound", "a9");
            cfg.pre = adhan.optInt("pre", 15);
            JSONObject per = adhan.optJSONObject("perPrayer");
            if (per != null) {
                for (int i = 0; i < 5; i++) {
                    JSONObject pp = per.optJSONObject(AdhanSchedule.KEYS[i]);
                    if (pp == null) continue;
                    cfg.perEnabled[i] = pp.optBoolean("enabled", true);
                    cfg.perSound[i] = pp.optString("sound", "default");
                    Object pre = pp.opt("pre");
                    cfg.perPre[i] = (pre instanceof Number)
                            ? ((Number) pre).intValue() : -1;
                }
            }
        } catch (Exception ignored) {
            cfg.enabled = false;
        }
        return cfg;
    }

    private static List<AdhanSchedule.Entry> parseLegacy(String json, long now) {
        List<AdhanSchedule.Entry> out = new ArrayList<>();
        try {
            JSONArray arr = new JSONArray(json);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                long at = o.optLong("at", 0);
                if (at <= now + 1000) continue;
                AdhanSchedule.Entry e = new AdhanSchedule.Entry();
                e.at = at;
                e.title = o.optString("title", "رفيق المؤمن");
                e.body = o.optString("body", "");
                e.url = o.optString("url", "");
                e.kind = o.optString("kind", "pre");
                out.add(e);
            }
        } catch (Exception ignored) {}
        Collections.sort(out, new Comparator<AdhanSchedule.Entry>() {
            @Override public int compare(AdhanSchedule.Entry a, AdhanSchedule.Entry b) {
                return Long.compare(a.at, b.at);
            }
        });
        if (out.size() > MAX_ALARMS) out = new ArrayList<>(out.subList(0, MAX_ALARMS));
        return out;
    }

    private static PendingIntent pendingIntent(Context ctx, int id, Intent intent) {
        if (intent == null) intent = new Intent(ctx, AdhanReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, id, intent, flags);
    }
}
