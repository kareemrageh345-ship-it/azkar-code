// مطابقة نسخة المساحة/المتصفح حرفيًا
package com.rafiqalmumin.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String HOST = "rafiq.app";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final int REQ_LOCATION = 101;
    private static final int REQ_NOTIFICATIONS = 102;
    private static final int REQ_FILE = 103;

    private WebView webView;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;
    private ValueCallback<Uri[]> fileCallback;
    private boolean exactAlarmPrompted;
    private boolean swCleanupReloaded;
    private boolean takeoverSent;
    private boolean expectingReturn; // منتقي ملفات/صلاحية/إعدادات: لا استيلاء
    private BroadcastReceiver pauseWebReceiver;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try { AdhanReceiver.ensureChannel(this); } catch (Exception ignored) {}
        // أندرويد 14 يشترط علم التصدير لمستقبلات البث غير النظامية،
        // وغيابه كان يرمي SecurityException فينهار التطبيق عند الفتح
        pauseWebReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                if (webView != null) webView.evaluateJavascript(
                        "window.__rafiqAudioEl&&window.__rafiqAudioEl.pause();", null);
            }
        };
        try {
            IntentFilter filter = new IntentFilter(PlaybackService.ACTION_PAUSE_WEB);
            if (Build.VERSION.SDK_INT >= 33) {
                registerReceiver(pauseWebReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(pauseWebReceiver, filter);
            }
        } catch (Exception ignored) {
            pauseWebReceiver = null;
        }

        webView = new WebView(this);
        webView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(webView);
        // أندرويد 15 (targetSdk 35) يفرض Edge-to-Edge: المحتوى يمتد تحت
        // شريطي الحالة والتنقل، فنضيف حشوًا بمقدارهما حتى لا يختفي
        // أعلى الصفحة أو الشريط السفلي تحتهما
        webView.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                int left, top, right, bottom;
                if (Build.VERSION.SDK_INT >= 30) {
                    android.graphics.Insets bars =
                            insets.getInsets(WindowInsets.Type.systemBars());
                    left = bars.left; top = bars.top;
                    right = bars.right; bottom = bars.bottom;
                } else {
                    left = insets.getSystemWindowInsetLeft();
                    top = insets.getSystemWindowInsetTop();
                    right = insets.getSystemWindowInsetRight();
                    bottom = insets.getSystemWindowInsetBottom();
                }
                v.setPadding(left, top, right, bottom);
                return insets;
            }
        });

        webView.setBackgroundColor(Color.parseColor("#E9F0EC"));
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        WebSettings s = webView.getSettings();
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setLayoutAlgorithm(WebSettings.LayoutAlgorithm.NORMAL);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setDefaultFontSize(16);
        s.setMinimumFontSize(1);

        if (Build.VERSION.SDK_INT >= 33) {
            s.setAlgorithmicDarkeningAllowed(false);
        } else if (Build.VERSION.SDK_INT >= 29) {
            s.setForceDark(WebSettings.FORCE_DARK_OFF);
        }
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);

        webView.addJavascriptInterface(new Bridge(), "AndroidBridge");
        webView.setWebViewClient(new Client());
        webView.setWebChromeClient(new Chrome());
        webView.loadUrl(START_URL);
    }

    public class Bridge {
        @JavascriptInterface
        public boolean isNative() { return true; }

        @JavascriptInterface
        public String notificationPermission() {
            if (Build.VERSION.SDK_INT < 33) return "granted";
            return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                    == PackageManager.PERMISSION_GRANTED ? "granted"
                    : (getSharedPreferences("rafiq", MODE_PRIVATE)
                            .getBoolean("notif_asked", false) ? "denied" : "default");
        }

        @JavascriptInterface
        public void requestNotifications() {
            runOnUiThread(new Runnable() { public void run() {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                                != PackageManager.PERMISSION_GRANTED) {
                    getSharedPreferences("rafiq", MODE_PRIVATE)
                            .edit().putBoolean("notif_asked", true).apply();
                    expectingReturn = true;
                    requestPermissions(
                            new String[]{Manifest.permission.POST_NOTIFICATIONS},
                            REQ_NOTIFICATIONS);
                }
            } });
        }

        @JavascriptInterface
        public void notify(String title, String body) {
            runOnUiThread(new Runnable() { public void run() {
                AdhanReceiver.ensureChannel(MainActivity.this);
                NotificationManager nm = (NotificationManager)
                        getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) {
                    nm.notify((int) (System.currentTimeMillis() % 100000),
                            AdhanReceiver.buildNotification(
                                    MainActivity.this,
                                    title == null ? "رفيق المؤمن" : title,
                                    body == null ? "" : body, false));
                }
            } });
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                int dur = Math.max(1, Math.min(ms, 500));
                if (Build.VERSION.SDK_INT >= 26) {
                    v.vibrate(VibrationEffect.createOneShot(
                            dur, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(dur);
                }
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void swCleanedReload() {
            runOnUiThread(new Runnable() { public void run() {
                if (swCleanupReloaded || webView == null) return;
                swCleanupReloaded = true;
                webView.loadUrl(START_URL);
            } });
        }

        @JavascriptInterface
        public void updateWidgets(final String json) {
            Widgets.save(MainActivity.this, json);
        }

        @JavascriptInterface
        public void playbackStarted(final String json) {
            // أول تشغيل صوت: اطلب صلاحية الإشعارات بوضوح حتى تظهر بطاقة التحكم
            runOnUiThread(new Runnable() { public void run() {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                                != PackageManager.PERMISSION_GRANTED) {
                    try {
                        expectingReturn = true;
                        requestPermissions(
                                new String[]{Manifest.permission.POST_NOTIFICATIONS},
                                REQ_NOTIFICATIONS);
                    } catch (Exception ignored) {}
                }
            } });
            Intent i = new Intent(MainActivity.this, PlaybackService.class);
            i.setAction(PlaybackService.ACTION_START);
            try {
                org.json.JSONObject o = new org.json.JSONObject(json);
                i.putExtra("url", o.optString("url", ""));
                i.putExtra("title", o.optString("title", "رفيق المؤمن"));
                i.putExtra("artist", o.optString("artist", "القرآن الكريم"));
                i.putExtra("posMs", (int) Math.round(o.optDouble("pos", 0) * 1000));
                i.putExtra("durationMs",
                        (int) Math.round(o.optDouble("duration", 0) * 1000));
            } catch (Exception e) {
                i.putExtra("title", json == null ? "رفيق المؤمن" : json);
            }
            startPlaybackService(i);
        }

        @JavascriptInterface
        public void playbackTakeover(String json) {
            try {
                org.json.JSONObject o = new org.json.JSONObject(json);
                Intent i = new Intent(MainActivity.this, PlaybackService.class);
                i.setAction(PlaybackService.ACTION_TAKEOVER);
                i.putExtra("url", o.optString("url", ""));
                i.putExtra("title", o.optString("title", "رفيق المؤمن"));
                i.putExtra("artist", o.optString("artist", "القرآن الكريم"));
                i.putExtra("posMs", (int) Math.round(o.optDouble("pos", 0) * 1000));
                startPlaybackService(i);
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void playbackStopped() {
            try {
                Intent i = new Intent(MainActivity.this, PlaybackService.class);
                i.setAction(PlaybackService.ACTION_STOP);
                startService(i);
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void scheduleAdhan(final String json) {
            AlarmScheduler.saveAndSchedule(MainActivity.this, json);
            runOnUiThread(new Runnable() { public void run() {
                maybePromptExactAlarm(json);
            } });
        }

        // إعدادات كاملة: أندرويد يولّد 8 أيام ويعيد التسليح دون فتح التطبيق
        @JavascriptInterface
        public void scheduleAdhanConfig(final String json) {
            AlarmScheduler.saveConfigAndSchedule(MainActivity.this, json);
            runOnUiThread(new Runnable() { public void run() {
                maybePromptExactAlarm(json);
            } });
        }
    }

    private void startPlaybackService(Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i);
            else startService(i);
        } catch (Exception e) {
            try { startService(i); } catch (Exception ignored) {}
        }
    }

    @Override
    protected void onDestroy() {
        if (pauseWebReceiver != null) {
            try { unregisterReceiver(pauseWebReceiver); } catch (Exception ignored) {}
            pauseWebReceiver = null;
        }
        super.onDestroy();
    }

    private void maybePromptExactAlarm(String json) {
        if (exactAlarmPrompted || Build.VERSION.SDK_INT < 31) return;
        if (json == null || json.length() < 10) return;
        if (json.contains("\"enabled\":false") && !json.contains("\"enabled\":true")) return;
        AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
        if (am == null || am.canScheduleExactAlarms()) return;
        exactAlarmPrompted = true;
        Toast.makeText(this,
                "فعّل «المنبهات والتذكيرات» لرفيق المؤمن ليؤذن في وقته بالضبط",
                Toast.LENGTH_LONG).show();
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse("package:" + getPackageName()));
            expectingReturn = true;
            startActivity(i);
        } catch (Exception ignored) {}
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view,
                                                          WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !HOST.equals(uri.getHost())) return null;
            String path = uri.getPath();
            if (path == null || path.equals("/")) path = "/index.html";

            path = Uri.decode(path);
            if (path.contains("..")) path = "/index.html";

            if (path.equals("/sw.js")) {
                return response("application/javascript", "/* no service worker in app */\n");
            }
            try {
                InputStream in = getAssets().open("web" + path);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-store");
                String type = mime(path);

                String charset = (type.startsWith("text/")
                        || type.contains("javascript") || type.contains("json")
                        || type.contains("svg")) ? "UTF-8" : null;
                return new WebResourceResponse(type, charset, 200,
                        "OK", headers, in);
            } catch (Exception e) {
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        new HashMap<>(),
                        new ByteArrayInputStream("".getBytes(StandardCharsets.UTF_8)));
            }
        }

        private WebResourceResponse response(String mime, String body) {
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers,
                    new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
        }

        private String mime(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".js")) return "application/javascript";
            if (path.endsWith(".json")) return "application/json";
            if (path.endsWith(".svg")) return "image/svg+xml";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
            if (path.endsWith(".webp")) return "image/webp";
            if (path.endsWith(".woff2")) return "font/woff2";
            if (path.endsWith(".ttf")) return "font/ttf";
            if (path.endsWith(".mp3")) return "audio/mpeg";
            return "application/octet-stream";
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null) return false;
            if (HOST.equals(uri.getHost())) return false;
            String scheme = uri.getScheme();
            if ("https".equals(scheme) || "http".equals(scheme)
                    || "mailto".equals(scheme) || "tel".equals(scheme)
                    || "geo".equals(scheme)) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {}
                return true;
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
            injectBridgeShim(view);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            injectBridgeShim(view);
        }
    }

    private void injectBridgeShim(WebView view) {
        String js = "(function(){"
            + "if(window.__rafiqNative)return;window.__rafiqNative=true;"

            + "try{if('serviceWorker' in navigator){"
            + "var hadController=!!navigator.serviceWorker.controller;"
            + "navigator.serviceWorker.getRegistrations().then(function(regs){"
            + "if(!regs.length&&!hadController)return;"
            + "return Promise.all(regs.map(function(r){return r.unregister();}))"
            + ".then(function(){try{return caches.keys().then(function(ks){"
            + "return Promise.all(ks.filter(function(k){"
            + "return k.indexOf('azkar-shell-')===0;})"
            + ".map(function(k){return caches.delete(k);}));});}catch(e){}})"
            + ".then(function(){try{AndroidBridge.swCleanedReload();}catch(e){}});"
            + "}).catch(function(){});}}catch(e){}"

            + "setTimeout(function(){try{var sp=document.getElementById('splashPage');"
            + "if(sp&&sp.parentNode)sp.parentNode.removeChild(sp);}catch(e){}},4500);"
            + "try{Object.defineProperty(window,'Notification',{configurable:true,value:"
            + "function(t,o){try{AndroidBridge.notify(String(t||'رفيق المؤمن'),"
            + "String((o&&o.body)||''));}catch(e){}}});"
            + "Object.defineProperty(window.Notification,'permission',"
            + "{get:function(){try{return AndroidBridge.notificationPermission();}"
            + "catch(e){return 'default';}}});"
            + "window.Notification.requestPermission=function(){"
            + "try{AndroidBridge.requestNotifications();}catch(e){}"
            + "return new Promise(function(r){setTimeout(function(){"
            + "try{r(AndroidBridge.notificationPermission());}catch(e){r('default');}},600);});};"
            + "}catch(e){}"
            + "try{navigator.vibrate=function(p){try{var ms=Array.isArray(p)?p[0]:p;"
            + "AndroidBridge.vibrate(Math.round(Number(ms)||10));return true;}"
            + "catch(e){return false;}};}catch(e){}"
            + "document.addEventListener('play',function(e){var el=e.target;"
            + "if(el&&(el.tagName==='AUDIO'||el.tagName==='VIDEO')){"
            + "window.__rafiqAudioEl=el;"
            + "var md=null;try{md=navigator.mediaSession&&navigator.mediaSession.metadata;}catch(err){}"
            + "try{AndroidBridge.playbackStarted(JSON.stringify({"
            + "url:el.currentSrc||el.src||'',"
            + "title:(md&&md.title)||document.title||'رفيق المؤمن',"
            + "artist:(md&&md.artist)||'القرآن الكريم',"
            + "pos:el.currentTime||0,"
            + "duration:isFinite(el.duration)?el.duration:0}));}catch(err){}"
            + "}},true);"
            + "window.__rafiqTakeover=function(){var el=window.__rafiqAudioEl;"
            + "if(!el||el.paused||!el.src)return;"
            + "if(el.src.indexOf('blob:')===0)return;"
            + "var md=null;try{md=navigator.mediaSession&&navigator.mediaSession.metadata;}catch(e){}"
            + "try{AndroidBridge.playbackTakeover(JSON.stringify({url:el.src,"
            + "pos:el.currentTime||0,title:(md&&md.title)||document.title||'رفيق المؤمن',"
            + "artist:(md&&md.artist)||'القرآن الكريم'}));el.pause();}catch(e){}};"
            + "window.__rafiqRestore=function(state){var el=window.__rafiqAudioEl;"
            + "if(!el||!state)return;"
            + "try{if(state.url&&el.src!==state.url)el.src=state.url;"
            + "var seek=function(){try{el.currentTime=state.pos||0;}catch(e){}};"
            + "if(el.readyState>=1)seek();else el.addEventListener('loadedmetadata',seek,{once:true});"
            + "if(state.playing&&!state.stopped)el.play();else el.pause();}catch(e){}};"
            + "function sync(){try{"
            + "var cfg={};try{cfg=JSON.parse(localStorage.getItem('azkar_adhan')||'{}');}catch(e){}"
            + "if(!cfg||!cfg.enabled){AndroidBridge.scheduleAdhanConfig("
            + "JSON.stringify({adhan:{enabled:false}}));return;}"
            + "var info=(typeof window.PrayerInfo==='function')?window.PrayerInfo():null;"
            + "var coords=(typeof window.PrayerPlace==='function')?window.PrayerPlace():null;"
            + "if(!info||!coords){"
            + "if(!localStorage.getItem('azkar_prayer_place'))"
            + "AndroidBridge.scheduleAdhanConfig(JSON.stringify({adhan:{enabled:false}}));"
            + "return;}"
            + "AndroidBridge.scheduleAdhanConfig(JSON.stringify({"
            + "lat:coords.lat,lon:coords.lon,"
            + "method:(info.method===null||info.method===undefined)?3:Number(info.method),"
            + "school:Number(info.school)||0,timezone:info.timezone||'',"
            + "adjust:info.adjust||{},adhan:cfg}));"
            + "}catch(e){}}"
            + "function syncWidgets(){try{"
            + "var info=(typeof window.PrayerInfo==='function')?window.PrayerInfo():null;"
            + "var coords=(typeof window.PrayerPlace==='function')?window.PrayerPlace():null;"
            + "if(!info||!coords)return;"
            + "var rows=(typeof window.PrayerSchedule==='function')?window.PrayerSchedule():[];"
            + "var dateISO=rows.length?rows[0].dateISO:'';"
            + "AndroidBridge.updateWidgets(JSON.stringify({"
            + "place:info.label||'',lat:coords.lat,lon:coords.lon,"
            + "method:(info.method===null||info.method===undefined)?3:Number(info.method),"
            + "school:Number(info.school)||0,adjust:info.adjust||{},"
            + "timezone:info.timezone||'',dateISO:dateISO,times:info.timings||{}}));"
            + "}catch(e){}}"
            + "setTimeout(syncWidgets,4500);setInterval(syncWidgets,60000);"
            + "document.addEventListener('visibilitychange',function(){"
            + "if(!document.hidden)setTimeout(syncWidgets,800);});"
            + "setTimeout(sync,4000);setInterval(sync,60000);"
            + "document.addEventListener('visibilitychange',function(){"
            + "if(!document.hidden)setTimeout(sync,500);});"
            + "})();";
        view.evaluateJavascript(js, null);
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onGeolocationPermissionsShowPrompt(
                String origin, GeolocationPermissions.Callback callback) {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)
                            == PackageManager.PERMISSION_GRANTED
                    || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                            == PackageManager.PERMISSION_GRANTED) {
                callback.invoke(origin, true, false);
                return;
            }
            geoCallback = callback;
            geoOrigin = origin;
            expectingReturn = true;
            requestPermissions(new String[]{
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION);
        }

        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                         FileChooserParams params) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = callback;
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("image/*");
            try {
                expectingReturn = true;
                startActivityForResult(
                        Intent.createChooser(intent, "اختر صورة"), REQ_FILE);
                return true;
            } catch (Exception e) {
                fileCallback = null;
                return false;
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions,
                                           int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        expectingReturn = false;
        boolean granted = grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_LOCATION && geoCallback != null) {
            geoCallback.invoke(geoOrigin, granted, false);
            geoCallback = null;
            geoOrigin = null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        expectingReturn = false;
        if (requestCode == REQ_FILE && fileCallback != null) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                result = new Uri[]{data.getData()};
            }
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {

            moveTaskToBack(true);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        takeoverSent = false;
        expectingReturn = false;
        if (webView != null) {
            webView.onResume();
            injectBridgeShim(webView);
            String state = PlaybackService.consumeStateJson();
            if (state != null && state.length() > 0) {
                try {
                    Intent stop = new Intent(this, PlaybackService.class);
                    stop.setAction(PlaybackService.ACTION_STOP);
                    startService(stop);
                } catch (Exception ignored) {}
                webView.evaluateJavascript(
                        "window.__rafiqRestore&&window.__rafiqRestore(" + state + ");",
                        null);
            }
        }
    }

    // الاستيلاء مرة واحدة فقط (onPause ثم onStop لا يكررانه)، ولا استيلاء
    // عند الخروج المؤقت لمنتقي ملفات/صلاحية حتى نعود لنفس الموضع
    private void takeoverOnce() {
        if (webView == null || takeoverSent || expectingReturn) return;
        takeoverSent = true;
        webView.evaluateJavascript(
                "window.__rafiqTakeover&&window.__rafiqTakeover();", null);
    }

    @Override
    protected void onStop() {
        takeoverOnce();
        super.onStop();
    }

    @Override
    protected void onPause() {
        if (!isFinishing()) takeoverOnce();
        super.onPause();
    }
}
