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
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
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
    private boolean mirrorPlaying;
    private long mirrorBasePosMs;
    private long mirrorSinceMs;
    private boolean resumeOnFocusGain;
    private boolean ducked;
    private final Handler posHandler = new Handler(Looper.getMainLooper());
    private final Runnable posTicker = new Runnable() {
        @Override public void run() {
            // موضع حي كل ثانية: الاستعادة لا تعيد تشغيل موضع قديم
            if (mirror && mirrorPlaying) {
                statePosMs = (int) mirrorPosMs();
                statePlaying = true;
            } else if (player != null && prepared) {
                try {
                    statePosMs = player.getCurrentPosition();
                    statePlaying = player.isPlaying();
                } catch (Exception ignored) {}
            }
            if ((mirror && mirrorPlaying)
                    || (player != null && prepared && isPlayerPlaying())) {
                posHandler.postDelayed(this, 1000);
            }
        }
    };

    private boolean isPlayerPlaying() {
        try { return player != null && prepared && player.isPlaying(); }
        catch (Exception e) { return false; }
    }

    private void startPosTicker() {
        posHandler.removeCallbacks(posTicker);
        posHandler.postDelayed(posTicker, 1000);
    }

    // تركيز الصوت: مكالمة/تطبيق آخر يوقفنا، والتنبيه القصير يخفض الصوت
    private final AudioManager.OnAudioFocusChangeListener focusListener =
            new AudioManager.OnAudioFocusChangeListener() {
        @Override public void onAudioFocusChange(int change) {
            if (change == AudioManager.AUDIOFOCUS_LOSS) {
                resumeOnFocusGain = false;
                if (isPlayingNow()) pause();
            } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                resumeOnFocusGain = isPlayingNow();
                if (resumeOnFocusGain) pause();
            } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                ducked = true;
                if (player != null && prepared) {
                    try { player.setVolume(0.2f, 0.2f); } catch (Exception ignored) {}
                }
            } else if (change == AudioManager.AUDIOFOCUS_GAIN) {
                if (ducked) {
                    ducked = false;
                    if (player != null && prepared) {
                        try { player.setVolume(1f, 1f); } catch (Exception ignored) {}
                    }
                }
                if (resumeOnFocusGain) {
                    resumeOnFocusGain = false;
                    resume();
                }
            }
        }
    };

    private boolean isPlayingNow() {
        return (mirror && mirrorPlaying) || isPlayerPlaying();
    }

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
                if (mirror) {
                    mirrorBasePosMs = Math.max(0, pos);
                    mirrorSinceMs = System.currentTimeMillis();
                    statePosMs = (int) mirrorBasePosMs;
                    showNotification();
                } else if (player != null && prepared) {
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
            if (mirror && mirrorPlaying) pause();
            else if (isPlayerPlaying()) pause();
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
                mirrorPlaying = true;
                releasePlayer();
                mirrorBasePosMs = pendingSeekMs;
                mirrorSinceMs = System.currentTimeMillis();
                statePosMs = pendingSeekMs;
                if (session != null) session.setActive(true);
                showNotification();
                startPosTicker();
            } else {
                mirror = false;
                mirrorPlaying = false;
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
                startPosTicker();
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
        if (mirror) {
            if (mirrorPlaying) return;
            // الاستيلاء الأصلي تأجل حتى طلب التشغيل: نبدأ من الموضع المجمّد
            pendingSeekMs = (int) mirrorBasePosMs;
            mirror = false;
            mirrorPlaying = false;
            wantPlay = true;
            stateStoppedByUser = false;
            startPlayer();
            return;
        }
        wantPlay = true;
        stateStoppedByUser = false;
        requestFocus();
        if (player != null && prepared) {
            player.start();
            updateState();
            showNotification();
            startPosTicker();
        } else if (url != null) {
            pendingSeekMs = statePosMs;
            startPlayer();
        }
    }

    private void pause() {
        if (mirror) {
            // تجميد فقط: لا مشغّل أصلي ولا تحميل شبكة حتى يطلب التشغيل
            mirrorBasePosMs = mirrorPosMs();
            mirrorPlaying = false;
            pauseWeb();
            wantPlay = false;
            statePosMs = (int) mirrorBasePosMs;
            statePlaying = false;
            posHandler.removeCallbacks(posTicker);
            showNotification();
            return;
        }
        wantPlay = false;
        if (player != null && prepared && player.isPlaying()) player.pause();
        updateState();
        showNotification();
    }

    private long mirrorPosMs() {
        if (!mirrorPlaying) return Math.max(0, mirrorBasePosMs);
        long pos = mirrorBasePosMs + (System.currentTimeMillis() - mirrorSinceMs);
        if (durationMs > 0) pos = Math.min(pos, durationMs);
        return Math.max(0, pos);
    }

    private void pauseWeb() {
        Intent i = new Intent(ACTION_PAUSE_WEB);
        i.setPackage(getPackageName());
        sendBroadcast(i);
    }

    // سورة كاملة فقط: .../NNN.mp3 أو .../NNN-001.mp3 برقم 1..114.
    // روابط الآيات (6 أرقام) والراديو والأذان وغيرها: التالي/السابق معطّل
    private static final Pattern SURAH_URL =
            Pattern.compile("/(\\d{3})(-001)?\\.mp3(\\?.*)?$");

    private int surahNumber() {
        if (url == null) return -1;
        Matcher m = SURAH_URL.matcher(url);
        if (!m.find()) return -1;
        int n;
        try { n = Integer.parseInt(m.group(1)); } catch (Exception e) { return -1; }
        return (n >= 1 && n <= 114) ? n : -1;
    }

    private boolean canSkip(int delta) {
        int n = surahNumber();
        return n > 0 && n + delta >= 1 && n + delta <= 114;
    }

    private void skip(int delta) {
        if (url == null || !canSkip(delta)) return; // لا رابط مكسور أبدًا
        int next = surahNumber() + delta;
        Matcher m = SURAH_URL.matcher(url);
        if (!m.find()) return;
        String nextUrl = url.substring(0, m.start(1))
                + String.format(java.util.Locale.US, "%03d", next)
                + (m.group(2) == null ? "" : m.group(2)) + ".mp3"
                + (m.group(3) == null ? "" : m.group(3));
        if (mirror) { mirror = false; mirrorPlaying = false; pauseWeb(); }
        url = nextUrl;
        title = "تلاوة القرآن الكريم — سورة " + next;
        durationMs = 0;
        pendingSeekMs = 0;
        wantPlay = true;
        stateStoppedByUser = false;
        startPlayer();
    }

    private void stopPlayback() {
        posHandler.removeCallbacks(posTicker);
        resumeOnFocusGain = false;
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
        statePlaying = isPlayingNow();
        if (player != null && prepared) {
            try { statePosMs = player.getCurrentPosition(); } catch (Exception ignored) {}
        }
        updateSessionState();
    }

    private void updateSessionState() {
        if (session == null) return;
        boolean playing = (mirror && mirrorPlaying) || isPlayerPlaying();
        long pos = mirror ? mirrorPosMs() : 0;
        if (player != null && prepared) {
            try {
                pos = player.getCurrentPosition();
                if (player.getDuration() > 0) durationMs = player.getDuration();
            } catch (Exception ignored) {}
        }
        long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SEEK_TO;
        if (canSkip(1)) actions |= PlaybackState.ACTION_SKIP_TO_NEXT;
        if (canSkip(-1)) actions |= PlaybackState.ACTION_SKIP_TO_PREVIOUS;
        session.setPlaybackState(new PlaybackState.Builder()
                .setState(playing ? PlaybackState.STATE_PLAYING
                        : PlaybackState.STATE_PAUSED, pos, playing ? 1f : 0f)
                .setActions(actions)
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
        boolean playing = (mirror && mirrorPlaying) || isPlayerPlaying();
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
                .setCategory(Notification.CATEGORY_TRANSPORT);
        int actionCount = 0;
        if (canSkip(-1)) {
            b.addAction(new Notification.Action.Builder(
                    android.R.drawable.ic_media_previous, "السابق",
                    serviceIntent(ACTION_PREV, 51)).build());
            actionCount++;
        }
        b.addAction(new Notification.Action.Builder(
                playing ? android.R.drawable.ic_media_pause
                        : android.R.drawable.ic_media_play,
                playing ? "إيقاف مؤقت" : "تشغيل",
                serviceIntent(ACTION_TOGGLE, 52)).build());
        actionCount++;
        if (canSkip(1)) {
            b.addAction(new Notification.Action.Builder(
                    android.R.drawable.ic_media_next, "التالي",
                    serviceIntent(ACTION_NEXT, 53)).build());
            actionCount++;
        }
        b.addAction(new Notification.Action.Builder(
                android.R.drawable.ic_menu_close_clear_cancel, "إيقاف",
                serviceIntent(ACTION_STOP, 54)).build());
        try {
            b.setLargeIcon(BitmapFactory.decodeResource(
                    getResources(), R.drawable.splash_icon));
        } catch (Exception ignored) {}
        if (Build.VERSION.SDK_INT >= 21 && session != null) {
            int[] compact = new int[Math.min(3, actionCount)];
            for (int i = 0; i < compact.length; i++) compact[i] = i;
            b.setStyle(new Notification.MediaStyle()
                    .setMediaSession(session.getSessionToken())
                    .setShowActionsInCompactView(compact));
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
                        .setOnAudioFocusChangeListener(focusListener)
                        .build();
            }
            audioManager.requestAudioFocus(focusRequest);
        } else {
            audioManager.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC,
                    AudioManager.AUDIOFOCUS_GAIN);
        }
    }

    private void abandonFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= 26 && focusRequest != null) {
            audioManager.abandonAudioFocusRequest(focusRequest);
        } else {
            audioManager.abandonAudioFocus(focusListener);
        }
    }

    @Override public void onDestroy() {
        posHandler.removeCallbacks(posTicker);
        abandonFocus();
        updateState();
        releasePlayer();
        if (session != null) session.release();
        super.onDestroy();
    }
}
