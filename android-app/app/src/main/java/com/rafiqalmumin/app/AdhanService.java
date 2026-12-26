// صوت الأذان داخل التطبيق نفسه
package com.rafiqalmumin.app;

import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

public class AdhanService extends Service {
    static final String ACTION_PLAY = "com.rafiqalmumin.app.PLAY_ADHAN";
    static final String ACTION_STOP = "com.rafiqalmumin.app.STOP_ADHAN";
    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelfClean();
            return START_NOT_STICKY;
        }
        String title = intent != null ? intent.getStringExtra("title") : null;
        String body = intent != null ? intent.getStringExtra("body") : null;
        String url = intent != null ? intent.getStringExtra("url") : null;
        AdhanReceiver.ensureChannel(this);
        android.app.Notification n = AdhanReceiver.buildNotification(
                this, title == null ? "الأذان" : title, body == null ? "" : body, true);
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(42, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(42, n);
            }
        } catch (Exception e) {
            // رفض النظام خدمة المقدمة لا يُسقط الأذان: إشعار عادي ونكمل التشغيل
            try {
                android.app.NotificationManager nm = (android.app.NotificationManager)
                        getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) nm.notify(42, n);
            } catch (Exception ignored) {}
        }
        if (url == null || !(url.startsWith("https://") || url.startsWith("audio/adhan/"))) {
            stopSelfClean();
            return START_NOT_STICKY;
        }
        try {
            releaseWakeLock(); // أذان سابق لم ينتهِ: لا نراكم أقفالًا
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "rafiq:adhan");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire(10 * 60 * 1000L);
            }
            releasePlayer();
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build());
            if (url.startsWith("audio/adhan/")) {

                android.content.res.AssetFileDescriptor afd =
                        getAssets().openFd("web/" + url);
                player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                afd.close();
            } else {
                player.setDataSource(url);
            }
            player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                public void onPrepared(MediaPlayer mp) { mp.start(); }
            });
            player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                public void onCompletion(MediaPlayer mp) { stopSelfClean(); }
            });
            player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                public boolean onError(MediaPlayer mp, int what, int extra) {
                    stopSelfClean(); return true;
                }
            });
            player.prepareAsync();
        } catch (Exception e) {
            stopSelfClean();
        }
        return START_NOT_STICKY;
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) {}
            try { player.release(); } catch (Exception ignored) {}
            player = null;
        }
    }

    private void releaseWakeLock() {
        if (wakeLock != null) {
            try { if (wakeLock.isHeld()) wakeLock.release(); }
            catch (Exception ignored) {}
            wakeLock = null;
        }
    }

    private void stopSelfClean() {
        releasePlayer();
        releaseWakeLock();
        try { stopForeground(true); } catch (Exception ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        releasePlayer();
        releaseWakeLock();
        super.onDestroy();
    }
}
