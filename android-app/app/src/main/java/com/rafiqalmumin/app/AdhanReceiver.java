// إن منع النظام الخدمة، الإشعار وحده أفضل من لا شيء
package com.rafiqalmumin.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AdhanReceiver extends BroadcastReceiver {
    static final String CHANNEL_ID = "adhan";

    static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager)
                ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(CHANNEL_ID) != null) return;
        NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID, "الأذان وتنبيهات الصلاة",
                NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("الأذان عند دخول وقت الصلاة والتنبيه قبلها");
        ch.enableVibration(true);
        nm.createNotificationChannel(ch);
    }

    static Notification buildNotification(Context ctx, String title, String body,
                                          boolean withStop) {
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent openPi = PendingIntent.getActivity(ctx, 7, open, flags);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CHANNEL_ID)
                : new Notification.Builder(ctx);
        b.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(openPi)
                .setAutoCancel(!withStop)
                .setCategory(Notification.CATEGORY_ALARM);
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH);
            b.setDefaults(Notification.DEFAULT_VIBRATE);
        }
        if (withStop) {
            Intent stop = new Intent(ctx, AdhanService.class);
            stop.setAction(AdhanService.ACTION_STOP);
            PendingIntent stopPi = PendingIntent.getService(ctx, 8, stop, flags);
            b.addAction(new Notification.Action.Builder(null, "إيقاف الأذان", stopPi).build());
            b.setOngoing(true);
        }
        return b.build();
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        ensureChannel(context);
        // إعادة تسليح نافذة 8 أيام: إن تغيّر اليوم أو الإعدادات تتجدد المنبهات
        // وحدها دون فتح التطبيق، وإن لم يتغير شيء فهي عملية فارغة بالبصمة
        try { AlarmScheduler.scheduleFromPrefs(context, false); }
        catch (Exception ignored) {}
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        String url = intent.getStringExtra("url");
        String kind = intent.getStringExtra("kind");
        if (title == null) title = "رفيق المؤمن";
        if (body == null) body = "";
        if ("adhan".equals(kind) && url != null && (url.startsWith("https://") || url.startsWith("audio/adhan/"))) {
            Intent svc = new Intent(context, AdhanService.class);
            svc.setAction(AdhanService.ACTION_PLAY);
            svc.putExtra("title", title);
            svc.putExtra("body", body);
            svc.putExtra("url", url);
            try {
                if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(svc);
                else context.startService(svc);
                return;
            } catch (Exception ignored) {

            }
        }
        NotificationManager nm = (NotificationManager)
                context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify((int) (System.currentTimeMillis() % 100000),
                    buildNotification(context, title, body, false));
        }
    }
}
