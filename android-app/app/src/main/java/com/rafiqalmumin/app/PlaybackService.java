// تشغيل القرآن في الخلفية بخدمة وسائط أصلية وإشعار تحكم
package com.rafiqalmumin.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import org.json.JSONObject;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class PlaybackService extends Service {
    static final String ACTION_START = "com.rafiqalmumin.app.PLAYBACK_START";
    static final String ACTION_STOP = "com.rafiqalmumin.app.PLAYBACK_STOP";
    static final String ACTION_TAKEOVER = "com.rafiqalmumin.app.PLAYBACK_TAKEOVER";
    static final String ACTION_TOGGLE = "com.rafiqalmumin.app.PLAYBACK_TOGGLE";
    static final String ACTION_NEXT = "com.rafiqalmumin.app.PLAYBACK_NEXT";
    static final String ACTION_PREV = "com.rafiqalmumin.app.PLAYBACK_PREV";
    static final String ACTION_PAUSE_WEB = "com.rafiqalmumin.app.PAUSE_WEB_AUDIO";
    private static final String CHANNEL = "playback_v2";
    private static final int NOTIF_ID = 43;

    private static volatile String stateUrl;
    private static volatile int statePosMs;
    private static volatile boolean statePlaying;
    private static volatile boolean stateActive;
    private static volatile boolean stateStoppedByUser;

    private MediaPlayer player;
    private MediaSession session;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private String url;
    private String title = "رفيق المؤمن";
    private String artist = "القرآن الكريم";
    private boolean prepared;
    private boolean wantPlay = true;
    private int pendingSeekMs;
    private long durationMs;
    private boolean mirror;
    private long mirrorBasePosMs;
    private long mirrorSinceMs;

    static String consumeStateJson() {
        if (!stateActive) return "";
        JSONObject o = new JSONObject();
        try {
            o.put("url", stateUrl == null ? "" : stateUrl);
            o.put("pos", statePosMs / 1000.0);
            o.put("playing", statePlaying && !stateStoppedByUser);
            o.put("stopped", stateStoppedByUser);
        } catch (Exception ignored) {}
        return o.toString();
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        session = new MediaSession(this, "RafiqPlayback");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { resume(); }
            @Override public void onPause() { pause(); }
            @Override public void onStop() { stopPlayback(); }
            @Override public void onSkipToNext() { skip(1); }
            @Override public void onSkipToPrevious() { skip(-1); }
            @Override public void onSeekTo(long pos) {
                if (player != null && prepared) {
                    player.seekTo((int) pos);
                    updateState();
                    showNotification();
                }
            }
        });
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS
                | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pf |= PendingIntent.FLAG_IMMUTABLE;
        session.setSessionActivity(
                PendingIntent.getActivity(this, 8, open, pf));
        session.setActive(true);
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_STOP.equals(action)) { stopPlayback(); return START_NOT_STICKY; }
        if (ACTION_TOGGLE.equals(action)) {
            if (mirror) {
                pendingSeekMs = (int) mirrorPosMs();
                mirror = false;
                pauseWeb();
                wantPlay = false;
                startPlayer();
            } else if (player != null && prepared && player.isPlaying()) pause();
            else resume();
            return START_STICKY;
        }
        if (ACTION_NEXT.equals(action)) { skip(1); return START_STICKY; }
        if (ACTION_PREV.equals(action)) { skip(-1); return START_STICKY; }
        if (ACTION_TAKEOVER.equals(action) || ACTION_START.equals(action)) {
            String newUrl = intent.getStringExtra("url");
            String t = intent.getStringExtra("title");
            String a = intent.getStringExtra("artist");
            if (t != null && t.length() > 0) title = t;
            if (a != null && a.length() > 0) artist = a;
            if (newUrl == null || newUrl.length() == 0) {
                showNotification();
                return START_STICKY;
            }
            url = newUrl;
            pendingSeekMs = intent.getIntExtra("posMs", 0);
            durationMs = intent.getIntExtra("durationMs", 0);
            wantPlay = true;
            stateStoppedByUser = false;
            stateActive = true;
            stateUrl = url;
            statePlaying = true;
            if (ACTION_START.equals(action)) {
                // بطاقة تحكم فورًا أثناء تشغيل الصفحة، بلا صوت مزدوج
                mirror = true;
                releasePlayer();
                mirrorBasePosMs = pendingSeekMs;
                mirrorSinceMs = System.currentTimeMillis();
                statePosMs = pendingSeekMs;
                if (session != null) session.setActive(true);
                showNotification();
            } else {
                mirror = false;
                startPlayer();
            }
            return START_STICKY;
        }
        return START_STICKY;
    }

    private void startPlayer() {
        releasePlayer();
        prepared = false;
        stateActive = true;
        stateUrl = url;
        statePosMs = pendingSeekMs;
        statePlaying = wantPlay;
        showNotification();
        requestFocus();
        player = new MediaPlayer();
        player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
        player.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build());
        player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
            @Override public void onPrepared(MediaPlayer mp) {
                prepared = true;
                if (pendingSeekMs > 0) mp.seekTo(pendingSeekMs);
                if (wantPlay) mp.start();
                updateState();
                showNotification();
            }
        });
        player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override public void onCompletion(MediaPlayer mp) {
                statePlaying = false;
                statePosMs = 0;
                updateSessionState();
                showNotification();
            }
        });
        player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                statePlaying = false;
                updateSessionState();
                showNotification();
                return true;
            }
        });
        try {
            if (url.startsWith("https://rafiq.app/")) {
                String asset = "web" + Uri.parse(url).getPath();
                AssetFileDescriptor afd = getAssets().openFd(asset);
                player.setDataSource(afd.getFileDescriptor(),
                        afd.getStartOffset(), afd.getLength());
                afd.close();
            } else {
                player.setDataSource(this, Uri.parse(url));
            }
            player.prepareAsync();
        } catch (Exception e) {
            statePlaying = false;
            showNotification();
        }
    }

    private void resume() {
        if (mirror) return;
        wantPlay = true;
        stateStoppedByUser = false;
        requestFocus();
        if (player != null && prepared) {
            player.start();
            updateState();
            showNotification();
        } else if (url != null) {
            pendingSeekMs = statePosMs;
            startPlayer();
        }
    }

    private void pause() {
        if (mirror) {
            pendingSeekMs = (int) mirrorPosMs();
            mirror = false;
            pauseWeb();
            wantPlay = false;
            startPlayer();
            return;
        }
        wantPlay = false;
        if (player != null && prepared && player.isPlaying()) player.pause();
        updateState();
        showNotification();
    }

    private long mirrorPosMs() {
        long pos = mirrorBasePosMs + (System.currentTimeMillis() - mirrorSinceMs);
        if (durationMs > 0) pos = Math.min(pos, durationMs);
        return Math.max(0, pos);
    }

    private void pauseWeb() {
        Intent i = new Intent(ACTION_PAUSE_WEB);
        i.setPackage(getPackageName());
        sendBroadcast(i);
    }

    private void skip(int delta) {
        if (url == null) return;
        if (mirror) { mirror = false; pauseWeb(); }
        String next = shiftedUrl(url, delta);
        if (next == null) {
            if (player != null && prepared) player.seekTo(0);
            return;
        }
        url = next;
        pendingSeekMs = 0;
        wantPlay = true;
        startPlayer();
    }

    private String shiftedUrl(String u, int delta) {
        Matcher m = Pattern.compile("(\\d+)(\\.mp3)(\\?.*)?$").matcher(u);
        if (!m.find()) return null;
        String digits = m.group(1);
        long value;
        try { value = Long.parseLong(digits); } catch (Exception e) { return null; }
        long shifted = value + delta;
        if (shifted < 1) return null;
        String padded = String.format("%0" + digits.length() + "d", shifted);
        return u.substring(0, m.start(1)) + padded + m.group(2)
                + (m.group(3) == null ? "" : m.group(3));
    }

    private void stopPlayback() {
        stateStoppedByUser = true;
        statePlaying = false;
        stateActive = false;
        releasePlayer();
        abandonFocus();
        if (session != null) session.setActive(false);
        try { stopForeground(true); } catch (Exception ignored) {}
        stopSelf();
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) {}
            player.release();
            player = null;
        }
        prepared = false;
    }

    private void updateState() {
        stateUrl = url;
        statePlaying = player != null && prepared && player.isPlaying();
        if (player != null && prepared) {
            try { statePosMs = player.getCurrentPosition(); } catch (Exception ignored) {}
        }
        updateSessionState();
    }

    private void updateSessionState() {
        if (session == null) return;
        boolean playing = mirror
                || (player != null && prepared && player.isPlaying());
        long pos = mirror ? mirrorPosMs() : 0;
        if (player != null && prepared) {
            try {
                pos = player.getCurrentPosition();
                if (player.getDuration() > 0) durationMs = player.getDuration();
            } catch (Exception ignored) {}
        }
        session.setPlaybackState(new PlaybackState.Builder()
                .setState(playing ? PlaybackState.STATE_PLAYING
                        : PlaybackState.STATE_PAUSED, pos, playing ? 1f : 0f)
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                        | PlaybackState.ACTION_STOP
                        | PlaybackState.ACTION_SKIP_TO_NEXT
                        | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                        | PlaybackState.ACTION_SEEK_TO)
                .build());
        MediaMetadata.Builder mb = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artist)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE, artist)
                .putString(MediaMetadata.METADATA_KEY_ALBUM, "رفيق المؤمن")
                .putLong(MediaMetadata.METADATA_KEY_DURATION, durationMs);
        try {
            android.graphics.Bitmap art = BitmapFactory.decodeResource(
                    getResources(), R.drawable.splash_icon);
            if (art != null) {
                mb.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
                mb.putBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON, art);
            }
        } catch (Exception ignored) {}
        session.setMetadata(mb.build());
    }

    private PendingIntent serviceIntent(String action, int code) {
        Intent i = new Intent(this, PlaybackService.class);
        i.setAction(action);
        int pf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pf |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, code, i, pf);
    }

    private void showNotification() {
        NotificationManager nm = (NotificationManager)
                getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && Build.VERSION.SDK_INT >= 26
                && nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL, "تشغيل القرآن", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setSound(null, null);
            ch.enableVibration(false);
            ch.setShowBadge(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
        boolean playing = mirror
                || (player != null && prepared && player.isPlaying());
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pf |= PendingIntent.FLAG_IMMUTABLE;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        b.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(artist)
                .setContentIntent(PendingIntent.getActivity(this, 9, open, pf))
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .setDeleteIntent(serviceIntent(ACTION_STOP, 55))
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_TRANSPORT)
                .addAction(new Notification.Action.Builder(
                        android.R.drawable.ic_media_previous, "السابق",
                        serviceIntent(ACTION_PREV, 51)).build())
                .addAction(new Notification.Action.Builder(
                        playing ? android.R.drawable.ic_media_pause
                                : android.R.drawable.ic_media_play,
                        playing ? "إيقاف مؤقت" : "تشغيل",
                        serviceIntent(ACTION_TOGGLE, 52)).build())
                .addAction(new Notification.Action.Builder(
                        android.R.drawable.ic_media_next, "التالي",
                        serviceIntent(ACTION_NEXT, 53)).build())
                .addAction(new Notification.Action.Builder(
                        android.R.drawable.ic_menu_close_clear_cancel, "إيقاف",
                        serviceIntent(ACTION_STOP, 54)).build());
        try {
            b.setLargeIcon(BitmapFactory.decodeResource(
                    getResources(), R.drawable.splash_icon));
        } catch (Exception ignored) {}
        if (Build.VERSION.SDK_INT >= 21 && session != null) {
            b.setStyle(new Notification.MediaStyle()
                    .setMediaSession(session.getSessionToken())
                    .setShowActionsInCompactView(0, 1, 2));
        }
        if (Build.VERSION.SDK_INT >= 31) {
            b.setForegroundServiceBehavior(
                    Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        updateSessionState();
        Notification n = b.build();
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NOTIF_ID, n,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIF_ID, n);
            }
        } catch (Exception e) {
            // لا ننهار لو رفض النظام بدء خدمة المقدمة: البطاقة تظهر كإشعار عادي
            try { if (nm != null) nm.notify(NOTIF_ID, n); }
            catch (Exception ignored) {}
        }
    }

    private void requestFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            if (focusRequest == null) {
                focusRequest = new AudioFocusRequest.Builder(
                        AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                                .build())
                        .build();
            }
            audioManager.requestAudioFocus(focusRequest);
        } else {
            audioManager.requestAudioFocus(null, AudioManager.STREAM_MUSIC,
                    AudioManager.AUDIOFOCUS_GAIN);
        }
    }

    private void abandonFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= 26 && focusRequest != null) {
            audioManager.abandonAudioFocusRequest(focusRequest);
        } else {
            audioManager.abandonAudioFocus(null);
        }
    }

    @Override public void onDestroy() {
        updateState();
        releasePlayer();
        if (session != null) session.release();
        super.onDestroy();
    }
}
