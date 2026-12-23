// إشعار تحكم أثناء تشغيل القرآن في الخلفية
package com.rafiqalmumin.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

public class PlaybackService extends Service {
    static final String ACTION_START = "com.rafiqalmumin.app.PLAYBACK_START";
    static final String ACTION_STOP = "com.rafiqalmumin.app.PLAYBACK_STOP";
    private static final String CHANNEL = "playback";

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }
        String title = intent != null ? intent.getStringExtra("title") : null;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && Build.VERSION.SDK_INT >= 26
                && nm.getNotificationChannel(CHANNEL) == null) {
            nm.createNotificationChannel(new NotificationChannel(
                    CHANNEL, "تشغيل القرآن", NotificationManager.IMPORTANCE_LOW));
        }
        Intent open = new Intent(this, MainActivity.class);
        int pf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pf |= PendingIntent.FLAG_IMMUTABLE;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        b.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title == null ? "رفيق المؤمن" : title)
                .setContentText("يُشغَّل الآن — اضغط للعودة للتطبيق")
                .setContentIntent(PendingIntent.getActivity(this, 9, open, pf))
                .setOngoing(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC);
        Notification n = b.build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(43, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(43, n);
        }
        return START_NOT_STICKY;
    }
}
