package com.pinoutai.app;

import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.media.audiofx.AcousticEchoCanceler;
import android.media.audiofx.NoiseSuppressor;
import android.util.Base64;
import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Native Android shell for PinoutAI & OBD-II:
 * - Hosts full WebView with auto-granted mic/camera & native file chooser
 * - Supports BOTH your PinoutAI Tailscale Server AND built-in Standalone BYOK Mode
 * - Bridges real Android MediaSession headphone taps + native Bluetooth OBD-II + Android TTS
 */
public class MainActivity extends Activity {
    private static final String PREFS = "pinoutai_prefs";
    private static final String KEY_SERVER_URL = "server_url";
    private static final String KEY_FORCE_STANDALONE = "force_standalone";
    /** No built-in server: the user pairs one (QR code) or types its address. */
    private static final String DEFAULT_SERVER_URL = "";
    private static final String APP_LOCK_TITLE = "Unlock PinoutAI";
    private static final long RELOCK_IDLE_MS = 15L * 60L * 1000L;
    private static final String STANDALONE_URL = "file:///android_asset/standalone.html";
    /** The screen's address when no home server is paired. Nothing is there: the app answers it itself. */
    private static final String APP_URL = "https://app.pinoutai.invalid/";
    private static final int REQ_PERMS = 101;
    private static final int REQ_FILE_CHOOSER = 102;
    private static final int REQ_VOICE_INPUT = 103;
    private static final int REQ_WEB_PERMS = 104;

    private WebView webView;
    private LinearLayout lockOverlay;
    private TextView lockStatusView;
    private boolean isUnlocked = false;
    private boolean webViewLoaded = false;
    private boolean biometricPromptShowing = false;
    private long backgroundedAtMs = 0L;
    private String pendingUrl = DEFAULT_SERVER_URL;
    private SecureStore secure;
    private ValueCallback<Uri[]> filePathCallback;
    private TextToSpeech nativeTts;
    private BroadcastReceiver headphoneReceiver;
    private AudioManager mainAudio;
    private volatile AudioRecord micRecord;
    private NoiseSuppressor micNoise;
    private AcousticEchoCanceler micEcho;
    private WebView printView;
    private AudioFocusRequest duckRequest;
    private final android.os.Handler duckHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable duckTimeout = () -> duckOthers(false);

    @SuppressLint("MissingPermission")
    private synchronized boolean startNativeMic() {
        if (micRecord != null) return true;
        final int rate = 16000;
        try {
            int smallest = AudioRecord.getMinBufferSize(rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            final AudioRecord record = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, rate,
                    AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(smallest, 8192));
            if (record.getState() != AudioRecord.STATE_INITIALIZED) {
                record.release();
                return false;
            }
            AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
            for (AudioDeviceInfo device : audio.getDevices(AudioManager.GET_DEVICES_INPUTS)) {
                if (device.getType() == AudioDeviceInfo.TYPE_BUILTIN_MIC) {
                    record.setPreferredDevice(device);
                    break;
                }
            }
            if (NoiseSuppressor.isAvailable()) micNoise = NoiseSuppressor.create(record.getAudioSessionId());
            if (AcousticEchoCanceler.isAvailable()) micEcho = AcousticEchoCanceler.create(record.getAudioSessionId());
            record.startRecording();
            micRecord = record;
            new Thread(() -> {
                short[] samples = new short[1024];
                byte[] bytes = new byte[samples.length * 2];
                while (micRecord == record) {
                    int n = record.read(samples, 0, samples.length);
                    if (n <= 0) break;
                    for (int i = 0; i < n; i++) {
                        // Recognition audio is quiet; the page's speech detector expects a normal level.
                        int v = Math.max(-32768, Math.min(32767, samples[i] * 3));
                        bytes[i * 2] = (byte) v;
                        bytes[i * 2 + 1] = (byte) (v >> 8);
                    }
                    String chunk = Base64.encodeToString(bytes, 0, n * 2, Base64.NO_WRAP);
                    runOnUiThread(() -> {
                        if (webView != null && micRecord == record) webView.evaluateJavascript("window.__mvPcm&&window.__mvPcm('" + chunk + "')", null);
                    });
                }
                try { record.release(); } catch (Exception ignored) {}
            }, "NativeMic").start();
            return true;
        } catch (Exception e) {
            android.util.Log.w("PinoutMic", "native mic failed: " + e);
            return false;
        }
    }

    private synchronized void stopNativeMic() {
        AudioRecord record = micRecord;
        micRecord = null;
        if (micNoise != null) { micNoise.release(); micNoise = null; }
        if (micEcho != null) { micEcho.release(); micEcho = null; }
        if (record != null) {
            try { record.stop(); } catch (Exception ignored) {}
        }
    }

    /** Transient "may duck" focus: music dips while we talk and comes back on its own. */
    private void duckOthers(boolean on) {
        AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        duckHandler.removeCallbacks(duckTimeout);
        if (audio == null) return;
        if (on) {
            duckHandler.postDelayed(duckTimeout, 180_000L); // never leave music quiet if the page stops
            if (duckRequest != null) return;
            duckRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANT)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .build();
            audio.requestAudioFocus(duckRequest);
        } else if (duckRequest != null) {
            audio.abandonAudioFocusRequest(duckRequest);
            duckRequest = null;
        }
    }
    private LocationManager locationManager;
    private LocationListener nativeGpsListener;
    private volatile Location lastKnownLoc;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        CrashLog.install(this);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setStatusBarColor(Color.parseColor("#0b0f17"));
        getWindow().setNavigationBarColor(Color.parseColor("#0b0f17"));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0b0f17"));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            } else {
                v.setPadding(
                        insets.getSystemWindowInsetLeft(),
                        insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(),
                        insets.getSystemWindowInsetBottom()
                );
                return insets.consumeSystemWindowInsets();
            }
        });

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0b0f17"));
        webView.setVisibility(View.GONE);
        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        lockOverlay = buildLockOverlay();
        root.addView(lockOverlay, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        setContentView(root);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setGeolocationEnabled(true);
        // Local assets are served via file:///android_asset only; no cross-file reads.
        ws.setAllowFileAccess(true);
        ws.setAllowFileAccessFromFileURLs(false);
        ws.setAllowUniversalAccessFromFileURLs(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);

        removeOnPhoneModels();
        secure = new SecureStore(this);
        NativeBridge nativeBridge = new NativeBridge();
        webView.addJavascriptInterface(nativeBridge, "PinoutNative");
        // Old home-server pages (before the rename) still call window.MauriceNative.
        webView.addJavascriptInterface(nativeBridge, "MauriceNative");
        // A page cached by an older version must not answer instead of the bundled one.
        android.webkit.ServiceWorkerController.getInstance().setServiceWorkerClient(new android.webkit.ServiceWorkerClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                return bundled(request);
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return bundled(request);
            }
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                currentUrl = url == null ? "" : url;
                recoveryActive = recoveryActive && "about:blank".equals(currentUrl);
            }
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    String failing = request.getUrl() != null ? request.getUrl().toString() : DEFAULT_SERVER_URL;
                    String desc = (error != null && error.getDescription() != null)
                            ? error.getDescription().toString() : "Connection error";
                    boolean alreadyShowing = recoveryActive;
                    showConnectionRecoveryPage(view, failing, desc);
                    // P5: auto-probe after a main-frame failure; if the server stays down
                    // the standalone page loads by itself (guarded against user taps).
                    if (!alreadyShowing) startErrorAutoSequence();
                }
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                // P5: a successful server page load ends offline mode and the probe loop.
                if (url != null && url.startsWith("http") && modeOffline) {
                    android.util.Log.i("PinoutProbe", "server page loaded -> online, probe loop stopped");
                    modeOffline = false;
                    stopProbeLoop();
                }
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> handleWebPermission(request));
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, pageTrusted(), false);
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                try {
                    Intent i = params.createIntent();
                    startActivityForResult(i, REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }
        });

        nativeTts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                nativeTts.setLanguage(Locale.US);
            }
        });

        requestRuntimePermissions();
        startCoreService();
        registerHeadphoneReceiver();
        locationManager = (LocationManager) getSystemService(LOCATION_SERVICE);
        lastKnownLoc = readBestLastLocation();

        SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
        String url = sp.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        if (url == null || url.isEmpty()) {
            url = DEFAULT_SERVER_URL;
            sp.edit().putString(KEY_SERVER_URL, url).apply();
        }
        // P5: KEY_SERVER_URL must only ever hold an http(s) server URL. Older builds
        // wrote the standalone file:// URL here; migrate that back to the server URL
        // and remember the user's explicit standalone choice in its own key.
        if (url.equals(STANDALONE_URL) || url.startsWith("file://")) {
            url = DEFAULT_SERVER_URL;
            sp.edit().putString(KEY_SERVER_URL, url).putBoolean(KEY_FORCE_STANDALONE, true).apply();
        }
        if (!url.isEmpty() && sp.getString("server_origin", "").isEmpty()) rememberServer(url);
        pendingUrl = url;
        LogCrypt.configureFrom(this);
        applySecureScreen();
        getWindow().getDecorView().post(() -> { if (lockMinutes() < 0) onUnlocked(); else promptBiometricUnlock(); });
    }

    private LinearLayout buildLockOverlay() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(Color.parseColor("#0b0f17"));
        int pad = (int) (32 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad, pad, pad);

        TextView title = new TextView(this);
        title.setText("PinoutAI");
        title.setTextColor(Color.parseColor("#f8fafc"));
        title.setTextSize(26f);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setGravity(Gravity.CENTER);
        box.addView(title);

        lockStatusView = new TextView(this);
        lockStatusView.setText("Verify with your phone's biometrics to unlock");
        lockStatusView.setTextColor(Color.parseColor("#94a3b8"));
        lockStatusView.setTextSize(15f);
        lockStatusView.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        subLp.topMargin = (int) (10 * getResources().getDisplayMetrics().density);
        subLp.bottomMargin = (int) (28 * getResources().getDisplayMetrics().density);
        box.addView(lockStatusView, subLp);

        Button btn = new Button(this);
        btn.setText("Unlock with Biometrics");
        btn.setAllCaps(false);
        btn.setTextColor(Color.WHITE);
        btn.setTextSize(16f);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor("#0284c7"));
        bg.setCornerRadius(14 * getResources().getDisplayMetrics().density);
        btn.setBackground(bg);
        int bp = (int) (16 * getResources().getDisplayMetrics().density);
        btn.setPadding(bp * 2, bp, bp * 2, bp);
        btn.setOnClickListener(v -> promptBiometricUnlock());
        box.addView(btn);
        return box;
    }

    private void applyAuthCookie(String url) {
        if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
        String token = secure != null ? secure.get("server_token") : "";
        if (token == null || token.isEmpty()) return;   // paired servers only; nothing is built into the app
        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(webView, true);
        String cookie = "voice_auth=" + token + "; Path=/; HttpOnly; SameSite=Lax" + (url.startsWith("https://") ? "; Secure" : "");
        cm.setCookie(url, cookie);
        cm.setCookie(originOf(url), cookie);
        cm.flush();
    }

    // ---- server pairing + security settings helpers ----------------------------------------
    private static String originOf(String url) {
        try {
            Uri u = Uri.parse(url);
            return u.getScheme() + "://" + u.getHost() + (u.getPort() > 0 ? ":" + u.getPort() : "");
        } catch (Exception e) { return ""; }
    }

    private void js(String code) {
        runOnUiThread(() -> { if (webView != null) webView.evaluateJavascript(code, null); });
    }

    private void pairResult(boolean ok, String msg) {
        js("window.__pairResult&&window.__pairResult(" + ok + "," + org.json.JSONObject.quote(msg == null ? "" : msg) + ")");
    }

    private static void wipeDir(java.io.File dir) {
        java.io.File[] fs = dir.listFiles();
        if (fs == null) return;
        for (java.io.File f : fs) { if (f.isDirectory()) wipeDir(f); f.delete(); }
    }

    /** Exchanges the one-time code from the server's QR page for this phone's own revocable token. */
    private void pairWith(String payload) {
        try {
            String p = payload == null ? "" : payload.trim();
            String base, code;
            if (p.startsWith("{")) { org.json.JSONObject j = new org.json.JSONObject(p); base = j.optString("u"); code = j.optString("c"); }
            else { Uri u = Uri.parse(p); base = u.getQueryParameter("u"); code = u.getQueryParameter("c"); }
            if (base == null || code == null || base.isEmpty() || code.isEmpty()
                    || !(base.startsWith("https://") || base.startsWith("http://"))) throw new Exception("That is not a PinoutAI pairing code");
            if (strictBlocks(base)) throw new Exception("Strict mode is on and this server uses plain http://");
            if (!base.endsWith("/")) base = base + "/";
            HttpURLConnection c = (HttpURLConnection) new URL(base + "api/pair/redeem").openConnection();
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setConnectTimeout(10000);
            c.setReadTimeout(10000);
            c.setRequestProperty("Content-Type", "application/json");
            org.json.JSONObject body = new org.json.JSONObject();
            body.put("code", code);
            body.put("name", Build.MANUFACTURER + " " + Build.MODEL);
            try (java.io.OutputStream o = c.getOutputStream()) { o.write(body.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8)); }
            int rc = c.getResponseCode();
            java.io.InputStream in = rc >= 400 ? c.getErrorStream() : c.getInputStream();
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[2048]; int n;
            while (in != null && (n = in.read(buf)) > 0) bo.write(buf, 0, n);
            String resp = bo.toString("UTF-8");
            if (rc != 200) throw new Exception("The server refused the code (it may have expired or been used already)");
            String token = new org.json.JSONObject(resp).optString("token");
            if (token.isEmpty()) throw new Exception("The server did not return a token");
            secure.put("server_token", token);
            rememberServer(base);
            sec().edit().putBoolean(KEY_FORCE_STANDALONE, false).apply();
            final String go = base;
            runOnUiThread(() -> { pendingUrl = go; loadServerPage(); });
            pairResult(true, "Paired. Loading your server…");
        } catch (Exception e) {
            pairResult(false, e.getMessage());
        }
    }

    private SharedPreferences sec() { return getSharedPreferences(PREFS, MODE_PRIVATE); }
    private int lockMinutes() { return sec().getInt("sec_lock_min", 15); }
    private boolean strictHttps() { return sec().getBoolean("sec_strict_https", false); }

    private static boolean isLoopback(String url) {
        try { String h = Uri.parse(url).getHost(); return "127.0.0.1".equals(h) || "localhost".equals(h) || "::1".equals(h); }
        catch (Exception e) { return false; }
    }

    /** True if strict mode forbids this address (plain http to anything but this phone). */
    private boolean strictBlocks(String url) {
        return strictHttps() && url != null && url.startsWith("http://") && !isLoopback(url);
    }

    private void rememberServer(String url) {
        sec().edit().putString(KEY_SERVER_URL, url).putString("server_origin", originOf(url)).apply();
    }

    private void applySecureScreen() {
        boolean on = sec().getBoolean("sec_secure_screen", false);
        if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
        else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
    }

    private void onUnlocked() {
        isUnlocked = true;
        backgroundedAtMs = 0L;
        if (webView == null) {
            if (lockOverlay != null) lockOverlay.setVisibility(View.GONE);
            return;
        }
        if (webViewLoaded) {
            // Re-unlock after a re-lock: just show the page again.
            if (lockOverlay != null) lockOverlay.setVisibility(View.GONE);
            webView.setVisibility(View.VISIBLE);
            applyAuthCookie(pendingUrl);
            return;
        }
        SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
        boolean force = sp.getBoolean(KEY_FORCE_STANDALONE, false);
        if (force) {
            // Explicit user choice: standalone right away, no waiting. The probe loop
            // still runs so the offline banner learns the server state.
            bootDecided = true;
            android.util.Log.i("PinoutProbe", "boot: force_standalone=true -> standalone immediately");
            modeOffline = true;
            finishBootLoad(STANDALONE_URL, false);
            startProbeLoop();
            return;
        }
        // The screen is inside the app, so it opens at once whether or not home answers.
        bootDecided = true;
        finishBootLoad(pendingUrl.isEmpty() ? APP_URL : pendingUrl, true);
    }

    /** P5: hide the overlay, show the webview and load the boot-chosen URL. */
    private void finishBootLoad(String url, boolean online) {
        modeOffline = !online;
        if (lockOverlay != null) lockOverlay.setVisibility(View.GONE);
        webView.setVisibility(View.VISIBLE);
        webViewLoaded = true;
        applyAuthCookie(url); // no-op for file:// URLs
        webView.loadUrl(url);
        if (!online) startProbeLoop();
    }

    private void promptBiometricUnlock() {
        if (isUnlocked || biometricPromptShowing) return;
        KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        if (Build.VERSION.SDK_INT < 28 || (km != null && !km.isDeviceSecure())) {
            onUnlocked();
            return;
        }
        biometricPromptShowing = true;
        if (lockStatusView != null) {
            lockStatusView.setText("Verify with your phone's biometrics to unlock");
        }
        BiometricPrompt.Builder builder = new BiometricPrompt.Builder(this)
                .setTitle(APP_LOCK_TITLE)
                .setSubtitle("Use fingerprint, face, or device PIN");
        if (Build.VERSION.SDK_INT >= 30) {
            builder.setAllowedAuthenticators(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG
                    | BiometricManager.Authenticators.BIOMETRIC_WEAK
                    | BiometricManager.Authenticators.DEVICE_CREDENTIAL
            );
        } else if (Build.VERSION.SDK_INT >= 29) {
            builder.setDeviceCredentialAllowed(true);
        } else {
            builder.setNegativeButton("Cancel", getMainExecutor(), (d, w) -> {
                biometricPromptShowing = false;
            });
        }
        BiometricPrompt prompt = builder.build();
        prompt.authenticate(new CancellationSignal(), getMainExecutor(),
                new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                        biometricPromptShowing = false;
                        onUnlocked();
                    }

                    @Override
                    public void onAuthenticationError(int errorCode, CharSequence errString) {
                        biometricPromptShowing = false;
                        if (lockStatusView != null) {
                            lockStatusView.setText("Tap Unlock to verify with biometrics");
                        }
                    }

                    @Override
                    public void onAuthenticationFailed() {
                        if (lockStatusView != null) {
                            lockStatusView.setText("Not recognized — try again");
                        }
                    }
                });
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (isUnlocked) {
            backgroundedAtMs = System.currentTimeMillis();
        }
    }

    @Override
    protected void onStart() {
        super.onStart();
        startCoreService();   // Android stops an idle service while the app is in the background
        if (isUnlocked && backgroundedAtMs > 0L && lockMinutes() >= 0
                && (System.currentTimeMillis() - backgroundedAtMs) >= lockMinutes() * 60000L) {
            isUnlocked = false;
            if (webView != null) webView.setVisibility(View.GONE);
            if (lockOverlay != null) lockOverlay.setVisibility(View.VISIBLE);
            promptBiometricUnlock();
        } else if (isUnlocked && webViewLoaded && modeOffline) {
            // P5: refresh the offline banner right after coming back to the foreground.
            runProbe("onStart", null);
        }
    }

    // ---- trust + lazy permissions ------------------------------------------------
    private volatile String currentUrl = "";
    private volatile boolean recoveryActive = false;

    // ---- P5: true offline mode state ----
    private volatile boolean modeOffline = false;
    private volatile Boolean serverReachable = null; // null = never probed
    private volatile long lastProbeAt = 0L;
    private volatile boolean bootDecided = false;
    private final android.os.Handler probeHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable probeLoopTick;

    /**
     * The page's own files come from inside the app, under the home server's address. So the screen is the
     * same everywhere and opens without home; only what it asks the server for goes over the network.
     */
    private android.webkit.WebResourceResponse bundled(WebResourceRequest request) {
        try {
            if (!"GET".equals(request.getMethod())) return null;
            Uri want = request.getUrl();
            String paired = getSharedPreferences(PREFS, MODE_PRIVATE).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
            Uri home = Uri.parse("app.pinoutai.invalid".equals(want.getHost()) || paired.isEmpty() ? APP_URL : paired);
            if (home.getHost() == null || !home.getHost().equalsIgnoreCase(want.getHost())
                    || home.getPort() != want.getPort() || !String.valueOf(home.getScheme()).equals(want.getScheme())) return null;
            String base = home.getPath() == null || home.getPath().isEmpty() ? "/" : home.getPath();
            if (!base.endsWith("/")) base += "/";
            String path = want.getPath() == null ? "" : want.getPath();
            if (path.equals(base.substring(0, base.length() - 1))) path = base;
            if (!path.startsWith(base)) return null;
            String file = path.substring(base.length());
            if (file.isEmpty()) file = "index.html";
            if (file.contains("..") || !(file.equals("index.html") || file.equals("manifest.webmanifest")
                    || file.startsWith("static/") || file.startsWith("icon-"))) return null;
            String ext = file.substring(file.lastIndexOf('.') + 1);
            String mime = ext.equals("html") ? "text/html" : ext.equals("js") ? "application/javascript"
                    : ext.equals("css") ? "text/css" : ext.equals("png") ? "image/png"
                    : ext.equals("webmanifest") ? "application/manifest+json" : "application/octet-stream";
            android.webkit.WebResourceResponse out = new android.webkit.WebResourceResponse(
                    mime, ext.equals("png") ? null : "utf-8", getAssets().open("web/" + file));
            out.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control", "no-store"));
            return out;
        } catch (Exception notBundled) {
            return null;                        // newer server files the app doesn't have: fetch them
        }
    }

    /** True only for the bundled standalone page or the configured PinoutAI home server. */
    private boolean pageTrusted() {
        String u = currentUrl;
        if (u == null) return false;
        if (u.startsWith("file:///android_asset/") || u.startsWith(APP_URL)) return true;
        if (recoveryActive && "about:blank".equals(u)) return true;
        String saved = getSharedPreferences(PREFS, MODE_PRIVATE).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        try {
            Uri a = Uri.parse(u), b = Uri.parse(saved);
            return a.getHost() != null && a.getHost().equalsIgnoreCase(b.getHost());
        } catch (Exception e) { return false; }
    }

    // ---- P5: server reachability probing ---------------------------------------

    /** Shared JSON state object pushed to the page and returned by getServerState(). */
    private String buildProbeJson() {
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            o.put("mode", modeOffline ? "offline" : "online");
            o.put("reachable", serverReachable == null ? org.json.JSONObject.NULL : serverReachable);
            o.put("serverUrl", getSharedPreferences(PREFS, MODE_PRIVATE).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL));
            o.put("ts", System.currentTimeMillis());
            return o.toString();
        } catch (Exception e) { return ""; }
    }

    /** Push the current probe state to the page (only once a page is actually loaded). */
    private void pushProbeState() {
        if (webView == null || !webViewLoaded) return;
        final String json = buildProbeJson();
        if (json.isEmpty()) return;
        runOnUiThread(() -> {
            if (webView != null && webViewLoaded) {
                webView.evaluateJavascript("window.__mvServerProbe && window.__mvServerProbe(" + json + ")", null);
            }
        });
    }

    /**
     * Probe the saved server URL on a background thread (4s connect/read timeouts).
     * Any response below 500 counts as reachable; 500+ or any IOException means down.
     * After every probe the state is pushed to the page; onResult (main thread, may be
     * null) receives the verdict so callers can chain their follow-up action.
     */
    private void runProbe(String reason, java.util.function.Consumer<Boolean> onResult) {
        final String url = getSharedPreferences(PREFS, MODE_PRIVATE).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        android.util.Log.i("PinoutProbe", "probe start (" + reason + ") -> " + url);
        new Thread(() -> {
            boolean reachable = false;
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(url).openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(4000);
                conn.setReadTimeout(4000);
                conn.setInstanceFollowRedirects(true);
                int code = conn.getResponseCode();
                reachable = code < 500;
            } catch (Exception e) {
                reachable = false;
                android.util.Log.i("PinoutProbe", "probe error (" + reason + "): " + e);
            } finally {
                if (conn != null) try { conn.disconnect(); } catch (Exception ignored) {}
            }
            serverReachable = reachable;
            lastProbeAt = System.currentTimeMillis();
            android.util.Log.i("PinoutProbe", "probe result (" + reason + "): reachable=" + reachable);
            pushProbeState();
            if (onResult != null) {
                final boolean verdict = reachable;
                runOnUiThread(() -> onResult.accept(verdict));
            }
        }, "ServerProbe").start();
    }

    /** 60s re-probe chain on the main looper; runs only while modeOffline. */
    private void startProbeLoop() {
        stopProbeLoop();
        probeLoopTick = new Runnable() {
            @Override public void run() {
                if (!modeOffline) return; // goOnline / server page load ended offline mode
                runProbe("loop", null);
                probeHandler.postDelayed(this, 60_000L);
            }
        };
        android.util.Log.i("PinoutProbe", "starting 60s offline probe loop");
        probeHandler.postDelayed(probeLoopTick, 60_000L);
    }

    private void stopProbeLoop() {
        if (probeLoopTick != null) {
            probeHandler.removeCallbacks(probeLoopTick);
            probeLoopTick = null;
        }
    }

    /** Load the saved http server URL (retry / goOnline / mode-switcher 'Connect Server'). */
    private void loadServerPage() {
        String u = getSharedPreferences(PREFS, MODE_PRIVATE).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        pendingUrl = u;
        modeOffline = false;
        stopProbeLoop();
        applyAuthCookie(u);
        webView.loadUrl(u);
    }

    /** True while the recovery page is still the visible page (user hasn't tapped a button). */
    private boolean recoveryStillShowing() {
        return recoveryActive && webView != null && "about:blank".equals(currentUrl);
    }

    /**
     * After a main-frame load error: probe at t0 and again at t+5s. Server back ->
     * auto-retry; both down -> fall back to standalone and start the probe loop.
     * Every step is guarded so a user button tap aborts the sequence.
     */
    private void startErrorAutoSequence() {
        android.util.Log.i("PinoutProbe", "error auto-sequence: probe t0");
        runProbe("error-t0", first -> {
            if (!recoveryStillShowing()) { android.util.Log.i("PinoutProbe", "error auto-sequence: user acted, abort"); return; }
            if (first) {
                android.util.Log.i("PinoutProbe", "error auto-sequence: server reachable -> auto retryLoad");
                loadServerPage();
                return;
            }
            android.util.Log.i("PinoutProbe", "error auto-sequence: still down, re-probe at t+5s");
            probeHandler.postDelayed(() -> {
                if (!recoveryStillShowing()) { android.util.Log.i("PinoutProbe", "error auto-sequence: user acted, abort"); return; }
                runProbe("error-t5", second -> {
                    if (!recoveryStillShowing()) return;
                    if (second) {
                        android.util.Log.i("PinoutProbe", "error auto-sequence: server back -> auto retryLoad");
                        loadServerPage();
                    } else {
                        android.util.Log.i("PinoutProbe", "error auto-sequence: both probes down -> standalone + loop");
                        modeOffline = true;
                        webView.loadUrl(STANDALONE_URL);
                        startProbeLoop();
                    }
                });
            }, 5000L);
        });
    }

    private PermissionRequest pendingWebRequest;

    private void handleWebPermission(PermissionRequest request) {
        if (!pageTrusted()) { request.deny(); return; }
        List<String> needed = new ArrayList<>();
        for (String r : request.getResources()) {
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)
                    && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.RECORD_AUDIO);
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)
                    && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.CAMERA);
        }
        if (needed.isEmpty()) { request.grant(request.getResources()); return; }
        if (pendingWebRequest != null) pendingWebRequest.deny();
        pendingWebRequest = request;
        requestPermissions(needed.toArray(new String[0]), REQ_WEB_PERMS);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        boolean allOk = results.length > 0;
        for (int r : results) if (r != PackageManager.PERMISSION_GRANTED) allOk = false;
        // Mic / Bluetooth grants change which foreground-service types are allowed: re-enter foreground.
        for (int i = 0; i < results.length; i++) {
            if (results[i] == PackageManager.PERMISSION_GRANTED && (
                    Manifest.permission.RECORD_AUDIO.equals(perms[i])
                    || Manifest.permission.BLUETOOTH_CONNECT.equals(perms[i]))) {
                startCoreService();
                break;
            }
        }
        if (code == REQ_WEB_PERMS && pendingWebRequest != null) {
            PermissionRequest pr = pendingWebRequest;
            pendingWebRequest = null;
            if (allOk) pr.grant(pr.getResources()); else pr.deny();
        } else if (code == REQ_PERMS) {
            for (int i = 0; i < perms.length; i++) {
                if (results[i] == PackageManager.PERMISSION_GRANTED) continue;
                String p = perms[i];
                if (p.equals(Manifest.permission.BLUETOOTH_CONNECT) || p.equals(Manifest.permission.BLUETOOTH_SCAN)
                        || p.equals(Manifest.permission.BLUETOOTH)) {
                    Toast.makeText(this, "Bluetooth permission denied: OBD adapters can't be found. Enable it in Settings > Apps > PinoutAI > Permissions.", Toast.LENGTH_LONG).show();
                } else if (p.equals(Manifest.permission.ACCESS_FINE_LOCATION)) {
                    Toast.makeText(this, "Location denied: trip GPS and maps features are limited.", Toast.LENGTH_LONG).show();
                }
            }
        }
    }

    private void requestRuntimePermissions() {
        List<String> needed = new ArrayList<>();
        String[] perms = new String[]{
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION,
                Build.VERSION.SDK_INT >= 31 ? Manifest.permission.BLUETOOTH_CONNECT : Manifest.permission.BLUETOOTH,
                Build.VERSION.SDK_INT >= 31 ? Manifest.permission.BLUETOOTH_SCAN : Manifest.permission.BLUETOOTH_ADMIN,
        };
        // Mic/camera are requested lazily when the page actually asks for them.
        if (Build.VERSION.SDK_INT >= 33) {
            perms = java.util.Arrays.copyOf(perms, perms.length + 1);
            perms[perms.length - 1] = Manifest.permission.POST_NOTIFICATIONS;
        }
        for (String p : perms) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) needed.add(p);
        }
        if (!needed.isEmpty()) {
            requestPermissions(needed.toArray(new String[0]), REQ_PERMS);
        }
    }

    private void startCoreService() {
        Intent svc = new Intent(this, PinoutCoreService.class);
        svc.setAction(PinoutCoreService.ACTION_START);
        // A plain start: the app is on screen, and the service shows a notification only when busy.
        try { startService(svc); } catch (Exception ignored) {}
    }

    private void registerHeadphoneReceiver() {
        headphoneReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                final boolean focusLost = intent != null
                        && PinoutCoreService.ACTION_FOCUS_LOST.equals(intent.getAction());
                runOnUiThread(() -> {
                    if (webView != null) {
                        if (focusLost) {
                            // v285: service lost audio focus while the mic was open —
                            // let the page decide whether to sleep the mic for music.
                            webView.evaluateJavascript(
                                    "(function(){ if(window.__pinoutFocusLost){window.__pinoutFocusLost();} })()",
                                    null
                            );
                        } else {
                            webView.evaluateJavascript(
                                    "(function(){ if(window.__pinoutHeadphoneTap){window.__pinoutHeadphoneTap();} else { var b=document.getElementById('muteBtn'); if(b && b.style.display!=='none') b.click(); } })()",
                                    null
                            );
                        }
                    }
                });
            }
        };
        IntentFilter f = new IntentFilter(PinoutCoreService.ACTION_HEADPHONE_TAP);
        f.addAction(PinoutCoreService.ACTION_FOCUS_LOST);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(headphoneReceiver, f, RECEIVER_NOT_EXPORTED);
        else registerReceiver(headphoneReceiver, f);
    }

    private void showConnectionRecoveryPage(WebView view, String url, String errDesc) {
        String safeUrl = url.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
        String safeErr = errDesc.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
        String hint = safeErr.contains("NAME_NOT_RESOLVED")
                ? "Check your internet connection (Wi-Fi or cellular) and tap Retry."
                : "Server unreachable right now. Check your internet connection or switch to Standalone BYOK mode.";
        String html = "<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"
                + "<style>body{margin:0;min-height:100vh;background:#0b1120;color:#e2e8f0;font-family:-apple-system,sans-serif;"
                + "display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}"
                + ".card{max-width:420px;width:100%;background:#111a2e;border:1px solid #263554;border-radius:18px;padding:22px}"
                + "h2{margin:0 0 8px;color:#38bdf8;font-size:20px}p{margin:8px 0;color:#cbd5e1;font-size:14px;line-height:1.45}"
                + ".err{background:#1e1624;border:1px solid #ef4444;color:#fca5a5;padding:10px 12px;border-radius:10px;font-family:monospace;font-size:12px;word-break:break-all;margin:12px 0}"
                + "button{width:100%;margin-top:10px;padding:13px;border-radius:12px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font-size:15px;font-weight:600}"
                + ".pri{background:#0284c7;border-color:#0ea5e9}.ok{background:#0f766e;border-color:#14b8a6}</style></head><body>"
                + "<div class='card'><h2>PinoutAI &mdash; Server Unreachable</h2>"
                + "<div class='err'>" + safeErr + "<br>" + safeUrl + "</div>"
                + "<p>" + hint + "</p>"
                + "<p style='color:#64748b;font-size:12px'>Checking the server — if it stays down, Standalone mode loads automatically.</p>"
                + "<button class='pri' onclick='PinoutNative.retryLoad()'>&#x1F504; Retry Connection</button>"
                + "<button onclick='PinoutNative.openTailscale()'>&#x1F6E1;&#xFE0F; Open Tailscale</button>"
                + "<button class='ok' onclick='PinoutNative.loadStandalone()'>&#x26A1; Standalone BYOK + Local OBD</button>"
                + "<button onclick='PinoutNative.openModeSwitcher()'>&#x2699;&#xFE0F; Change Server URL</button>"
                + "</div></body></html>";
        recoveryActive = true;
        view.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }

    private void showModeSwitcherDialog() {
        SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
        String cur = sp.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        EditText input = new EditText(this);
        input.setText(cur);
        input.setSingleLine(true);

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(40, 20, 40, 10);
        box.addView(input);

        new AlertDialog.Builder(this)
                .setTitle("PinoutAI Mode")
                .setMessage("Switch between your PinoutAI Home Server or Standalone BYOK (OpenAI / OpenRouter / Ollama + direct Bluetooth OBD & 28k PinOut definitions).")
                .setView(box)
                .setPositiveButton("Connect Server", (d, w) -> {
                    String u = input.getText().toString().trim();
                    if (u.isEmpty()) { Toast.makeText(MainActivity.this, "Enter your server address, or pair by QR code", Toast.LENGTH_LONG).show(); return; }
                    if (strictBlocks(u)) { Toast.makeText(MainActivity.this, "Strict mode is on: plain http:// servers are blocked", Toast.LENGTH_LONG).show(); return; }
                    rememberServer(u);
                    sp.edit().putBoolean(KEY_FORCE_STANDALONE, false).apply();
                    pendingUrl = u;
                    loadServerPage();
                })
                .setNeutralButton("Standalone BYOK", (d, w) -> {
                    // P5: explicit standalone choice; KEY_SERVER_URL keeps the http server URL.
                    sp.edit().putBoolean(KEY_FORCE_STANDALONE, true).apply();
                    android.util.Log.i("PinoutProbe", "mode switcher: Standalone BYOK -> force_standalone=true");
                    modeOffline = true;
                    webView.loadUrl(STANDALONE_URL);
                    startProbeLoop();
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_VOICE_INPUT && resultCode == RESULT_OK && data != null) {
            ArrayList<String> matches = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (matches != null && !matches.isEmpty() && webView != null) {
                String txt = matches.get(0).replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ");
                runOnUiThread(() -> webView.evaluateJavascript("window.__pinoutVoiceResult && window.__pinoutVoiceResult('" + txt + "')", null));
            }
            return;
        }
        if (requestCode == REQ_FILE_CHOOSER && filePathCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            // Leave the app (service keeps running; use the notification's Stop button to end it).
            moveTaskToBack(true);
        }
    }

    @Override
    protected void onDestroy() {
        stopNativeMic();
        duckOthers(false);
        stopNativeLocationUpdates();
        probeHandler.removeCallbacksAndMessages(null);
        try { if (headphoneReceiver != null) unregisterReceiver(headphoneReceiver); } catch (Exception ignored) {}
        try { if (nativeTts != null) { nativeTts.stop(); nativeTts.shutdown(); } } catch (Exception ignored) {}
        super.onDestroy();
    }

    @SuppressLint("MissingPermission")
    private Location readBestLastLocation() {
        if (locationManager == null) return lastKnownLoc;
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
                && checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return lastKnownLoc;
        }
        Location best = lastKnownLoc;
        List<String> providers = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 31) providers.add(LocationManager.FUSED_PROVIDER);
        providers.add(LocationManager.GPS_PROVIDER);
        providers.add(LocationManager.NETWORK_PROVIDER);
        providers.add(LocationManager.PASSIVE_PROVIDER);
        for (String p : providers) {
            try {
                Location l = locationManager.getLastKnownLocation(p);
                if (l == null) continue;
                if (best == null || l.getTime() > best.getTime() + 15000L
                        || (Math.abs(l.getTime() - best.getTime()) <= 15000L && l.getAccuracy() < best.getAccuracy())) {
                    best = l;
                }
            } catch (Exception ignored) {}
        }
        if (best != null) lastKnownLoc = best;
        return best;
    }

    private void pushLocationToWeb(Location loc) {
        if (loc == null || webView == null) return;
        lastKnownLoc = loc;
        final double lat = loc.getLatitude();
        final double lon = loc.getLongitude();
        final double spd = loc.hasSpeed() ? loc.getSpeed() : -1.0;
        final double hdg = loc.hasBearing() ? loc.getBearing() : -1.0;
        final double acc = loc.hasAccuracy() ? loc.getAccuracy() : 999.0;
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        String.format(Locale.US,
                                "window.__pinoutGpsUpdate && window.__pinoutGpsUpdate(%.7f,%.7f,%.3f,%.2f,%.1f)",
                                lat, lon, spd, hdg, acc),
                        null
                );
            }
        });
    }

    @SuppressLint("MissingPermission")
    private void startNativeLocationUpdates() {
        if (locationManager == null) locationManager = (LocationManager) getSystemService(LOCATION_SERVICE);
        if (locationManager == null) return;
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
                && checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        Location best = readBestLastLocation();
        if (best != null) pushLocationToWeb(best);
        if (nativeGpsListener != null) return;
        nativeGpsListener = new LocationListener() {
            @Override
            public void onLocationChanged(Location location) {
                pushLocationToWeb(location);
            }
            @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
            @Override public void onProviderEnabled(String provider) {}
            @Override public void onProviderDisabled(String provider) {}
        };
        try {
            if (locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                locationManager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 1.5f, nativeGpsListener, getMainLooper());
            }
        } catch (Exception ignored) {}
        try {
            if (locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                locationManager.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 3000L, 5.0f, nativeGpsListener, getMainLooper());
            }
        } catch (Exception ignored) {}
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                locationManager.requestLocationUpdates(LocationManager.FUSED_PROVIDER, 1000L, 1.5f, nativeGpsListener, getMainLooper());
            }
        } catch (Exception ignored) {}
    }

    private void stopNativeLocationUpdates() {
        if (locationManager != null && nativeGpsListener != null) {
            try { locationManager.removeUpdates(nativeGpsListener); } catch (Exception ignored) {}
            nativeGpsListener = null;
        }
    }

    private boolean granted(String perm) {
        return checkSelfPermission(perm) == android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    private static final java.util.regex.Pattern GPS_KEY =
            java.util.regex.Pattern.compile("(?i)^(lat|lon|lng|latitude|longitude|gps.*|altitude|alt|bearing|heading|location.*)$");

    /** Removes position fields from every JSON line of an exported log. */
    private static String stripGpsLines(String text) {
        StringBuilder out = new StringBuilder();
        for (String line : text.split("\n")) {
            String t = line.trim();
            if (t.isEmpty()) continue;
            try {
                org.json.JSONObject o = new org.json.JSONObject(t);
                stripGpsObject(o);
                if ("gps".equalsIgnoreCase(o.optString("type"))) continue;   // whole position rows
                out.append(o.toString()).append('\n');
            } catch (Exception e) { out.append(t).append('\n'); }
        }
        return out.toString();
    }

    private static void stripGpsObject(org.json.JSONObject o) {
        java.util.List<String> kill = new java.util.ArrayList<>();
        java.util.Iterator<String> it = o.keys();
        while (it.hasNext()) {
            String k = it.next();
            if (GPS_KEY.matcher(k).matches()) kill.add(k);
            else { Object v = o.opt(k); if (v instanceof org.json.JSONObject) stripGpsObject((org.json.JSONObject) v); }
        }
        for (String k : kill) o.remove(k);
    }

    /** Phone models were removed from the app: give back the space their downloads took. */
    private void removeOnPhoneModels() {
        new Thread(() -> {
            java.io.File dir = new java.io.File(getFilesDir(), "models");
            java.io.File[] files = dir.listFiles();
            if (files != null) for (java.io.File f : files) f.delete();
            dir.delete();
        }).start();
    }

    private class NativeBridge {
        // ---- First-run setup checklist (what the app needs for full functionality) ----
        @JavascriptInterface public String getSetupStatus() {
            if (!pageTrusted()) return "{}";
            try {
                org.json.JSONObject o = new org.json.JSONObject();
                boolean s31 = Build.VERSION.SDK_INT >= 31;
                o.put("bluetooth", !s31 || (granted(android.Manifest.permission.BLUETOOTH_CONNECT) && granted(android.Manifest.permission.BLUETOOTH_SCAN)));
                o.put("location", granted(android.Manifest.permission.ACCESS_FINE_LOCATION));
                o.put("locationAll", granted(android.Manifest.permission.ACCESS_BACKGROUND_LOCATION));
                o.put("notifications", Build.VERSION.SDK_INT < 33 || granted(android.Manifest.permission.POST_NOTIFICATIONS));
                o.put("mic", granted(android.Manifest.permission.RECORD_AUDIO));
                android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
                o.put("battery", pm != null && pm.isIgnoringBatteryOptimizations(getPackageName()));
                o.put("adapter", !getSharedPreferences("bridge", MODE_PRIVATE).getString("adapter", "").isEmpty());
                o.put("trigger", !getSharedPreferences("bridge", MODE_PRIVATE).getString("trigger", "").isEmpty());
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }

        @JavascriptInterface public void setupAction(String key) {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                try {
                    switch (key == null ? "" : key) {
                        case "bluetooth":
                            requestPermissions(new String[]{android.Manifest.permission.BLUETOOTH_CONNECT, android.Manifest.permission.BLUETOOTH_SCAN}, 41); break;
                        case "location":
                            requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, 42); break;
                        case "locationAll":
                            if (!granted(android.Manifest.permission.ACCESS_FINE_LOCATION)) requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, 42);
                            else requestPermissions(new String[]{android.Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 43);
                            break;
                        case "notifications":
                            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 44); break;
                        case "mic":
                            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 45); break;
                        case "battery":
                            startActivity(new Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); break;
                        case "adapter":
                        case "trigger":
                            startActivity(new Intent(MainActivity.this, com.pinoutai.app.bridge.SetupActivity.class)); break;
                        default: break;
                    }
                } catch (Exception ignored) {}
            });
        }

        /** The page hands over the user's fuel calibration profiles (kept in prefs so trips are right when the app is closed). */
        @JavascriptInterface public void setFuelProfiles(String json) {
            if (!pageTrusted()) return;
            sec().edit().putString("fuel_profiles", json == null ? "" : json).apply();
            com.pinoutai.app.bridge.TripLog.setProfiles(json);
            TripLog.setProfiles(json);
        }

        /** A plain-text bug report the user can send: versions, phone, permissions, last crashes and app log lines. No keys or tokens. */
        /** Car and adapter facts for a tester's report: no full VIN, no location. */
        private String engineSummary() {
            StringBuilder out = new StringBuilder("\n--- car and adapter ---\n");
            java.net.HttpURLConnection c = null;
            try {
                c = (java.net.HttpURLConnection) new java.net.URL("http://127.0.0.1:8765/status").openConnection();
                c.setConnectTimeout(1000);
                c.setReadTimeout(3000);
                java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(c.getInputStream()));
                org.json.JSONObject st = new org.json.JSONObject(r.readLine());
                for (String k : new String[]{"connected", "adapter", "protocol", "poll_hz", "last_error"}) {
                    out.append(k).append(": ").append(st.optString(k)).append('\n');
                }
                String vin = st.optString("vin");
                if (vin.length() == 17) out.append("VIN (maker and model only): ").append(vin, 0, 8).append(", year code ").append(vin.charAt(9)).append('\n');
            } catch (Exception e) {
                out.append("OBD engine not running\n");
            } finally {
                if (c != null) c.disconnect();
            }
            return out.toString();
        }

        @JavascriptInterface public String getDiagnostics() {
            if (!pageTrusted()) return "";
            StringBuilder sb = new StringBuilder();
            try {
                android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                sb.append("PinoutAI ").append(pi.versionName).append(" (").append(pi.getLongVersionCode()).append(")\n");
            } catch (Exception ignored) {}
            sb.append("Phone: ").append(Build.MANUFACTURER).append(' ').append(Build.MODEL).append(", Android ").append(Build.VERSION.RELEASE)
              .append(" (API ").append(Build.VERSION.SDK_INT).append("), ").append(Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "?").append('\n');
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
            ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(mi);
            sb.append("RAM: ").append(mi.totalMem / 1048576).append(" MB, free space: ").append(getFilesDir().getUsableSpace() / 1048576).append(" MB\n");
            sb.append("Setup: ").append(getSetupStatus()).append('\n');
            sb.append(engineSummary());
            sb.append("Settings: ").append(getSecuritySettings().replaceAll("\"serverUrl\":\"[^\"]*\",?", "")).append('\n');
            sb.append("OBD adapter chosen: ").append(!getSharedPreferences("bridge", MODE_PRIVATE).getString("adapter", "").isEmpty()).append('\n');
            String crash = CrashLog.tail(MainActivity.this, 4000);
            sb.append("\n--- recent crashes ---\n").append(crash.isEmpty() ? "(none)\n" : crash);
            try {
                Process p = Runtime.getRuntime().exec(new String[]{"logcat", "-d", "-t", "150"});
                java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(p.getInputStream()));
                StringBuilder lg = new StringBuilder(); String line;
                while ((line = r.readLine()) != null) lg.append(line).append('\n');
                sb.append("\n--- app log (last lines) ---\n").append(lg.length() > 6000 ? lg.substring(lg.length() - 6000) : lg);
            } catch (Exception ignored) {}
            return sb.toString().replaceAll("-?\\d{1,3}\\.\\d{4,}", "[number removed]").replaceAll("(?i)(sk-[A-Za-z0-9_-]{10,}|bearer\\s+\\S+|voice_auth=\\S+|token=[^\\s&\"]+)", "[removed]");
        }

        // ---- Privacy & security settings (shown in the app's setup pages) ----
        @JavascriptInterface public String getSecuritySettings() {
            if (!pageTrusted()) return "{}";
            try {
                org.json.JSONObject o = new org.json.JSONObject();
                o.put("encryptLogs", sec().getBoolean("sec_encrypt_logs", false));
                o.put("secureScreen", sec().getBoolean("sec_secure_screen", false));
                o.put("lockMinutes", lockMinutes());
                o.put("strictHttps", strictHttps());
                o.put("stripGps", sec().getBoolean("sec_strip_gps", false));
                o.put("serverUrl", sec().getString(KEY_SERVER_URL, ""));
                o.put("paired", secure != null && !secure.get("server_token").isEmpty());
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }

        @JavascriptInterface public void setSecuritySetting(String key, String value) {
            if (!pageTrusted() || key == null) return;
            SharedPreferences.Editor ed = sec().edit();
            boolean on = "true".equals(value);
            switch (key) {
                case "encryptLogs": ed.putBoolean("sec_encrypt_logs", on).apply(); LogCrypt.setEnabled(on); break;
                case "secureScreen": ed.putBoolean("sec_secure_screen", on).apply(); runOnUiThread(MainActivity.this::applySecureScreen); break;
                case "strictHttps": ed.putBoolean("sec_strict_https", on).apply(); break;
                case "stripGps": ed.putBoolean("sec_strip_gps", on).apply(); break;
                case "lockMinutes":
                    try { ed.putInt("sec_lock_min", Integer.parseInt(value)).apply(); } catch (NumberFormatException ignored) {}
                    break;
                default: break;
            }
        }

        /** Erases everything this app stores on the phone, then restarts it. The home server's copies are not touched. */
        @JavascriptInterface public void wipeAllData() {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                try {
                    try { stopService(new Intent(MainActivity.this, PinoutCoreService.class)); } catch (Exception ignored) {}
                    try { stopService(new Intent(MainActivity.this, com.pinoutai.app.bridge.ObdBridgeService.class)); } catch (Exception ignored) {}
                    try { webView.clearCache(true); webView.clearHistory(); } catch (Exception ignored) {}
                    try { android.webkit.WebStorage.getInstance().deleteAllData(); } catch (Exception ignored) {}
                    try { CookieManager.getInstance().removeAllCookies(null); CookieManager.getInstance().flush(); } catch (Exception ignored) {}
                    java.io.File base = getFilesDir().getParentFile();
                    java.io.File prefsDir = new java.io.File(base, "shared_prefs");
                    java.io.File[] ps = prefsDir.listFiles();
                    if (ps != null) for (java.io.File f : ps) {
                        String n = f.getName().replace(".xml", "");
                        getSharedPreferences(n, MODE_PRIVATE).edit().clear().commit();
                    }
                    wipeDir(getFilesDir()); wipeDir(getCacheDir());
                    java.io.File ext = getExternalFilesDir(null); if (ext != null) wipeDir(ext);
                    LogCrypt.destroyKey();
                    try { java.security.KeyStore ks = java.security.KeyStore.getInstance("AndroidKeyStore"); ks.load(null); ks.deleteEntry("pinoutai_secret_v1"); } catch (Exception ignored) {}
                    Toast.makeText(MainActivity.this, "All PinoutAI data on this phone was deleted", Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Delete failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
                getWindow().getDecorView().postDelayed(() -> { finishAndRemoveTask(); System.exit(0); }, 1200);
            });
        }

        // ---- Pair with a home server by QR code (replaces any built-in server or token) ----
        @JavascriptInterface public void scanPairingQr() {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                try {
                    com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions o =
                            new com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions.Builder()
                                    .setBarcodeFormats(com.google.mlkit.vision.barcode.common.Barcode.FORMAT_QR_CODE).build();
                    com.google.mlkit.vision.codescanner.GmsBarcodeScanning.getClient(MainActivity.this, o).startScan()
                            .addOnSuccessListener(b -> { final String v = b.getRawValue(); if (v != null) new Thread(() -> pairWith(v)).start(); })
                            .addOnFailureListener(e -> pairResult(false, "Scan cancelled or not available: " + e.getMessage()));
                } catch (Throwable t) {
                    pairResult(false, "QR scanner not available on this phone (needs Google Play services). Paste the pairing link instead.");
                }
            });
        }

        /** payload = the pairing link from the QR code (pinoutai://pair?u=...&c=...) typed or pasted. */
        @JavascriptInterface public void completePairing(String payload) {
            if (!pageTrusted()) return;
            new Thread(() -> pairWith(payload)).start();
        }

        /** Search the web from the phone (the page only calls this when the user allowed it). Answer arrives in window.__webSearchDone(id, json). */
        @JavascriptInterface public void webSearch(String reqId, String query) {
            if (!pageTrusted()) return;
            new Thread(() -> {
                String json = WebSearch.search(query);
                js("window.__webSearchDone&&window.__webSearchDone(" + org.json.JSONObject.quote(reqId) + "," + org.json.JSONObject.quote(json) + ")");
            }).start();
        }

        // ---- Keystore-backed secrets (BYOK key) ----
        @JavascriptInterface public String secureGet(String name) { return pageTrusted() ? secure.get(name) : ""; }
        @JavascriptInterface public void secureSet(String name, String value) { if (pageTrusted()) secure.put(name, value); }


        // ---- Persistent drive logs (JSONL per drive session, shared as file attachments) ----
        private java.io.File logDir() {
            java.io.File d = new java.io.File(getFilesDir(), "drivelogs");
            if (!d.exists()) d.mkdirs();
            return d;
        }
        private boolean safeLogName(String n) { return n != null && n.matches("[A-Za-z0-9_\\-]{1,64}"); }

        @JavascriptInterface
        public synchronized boolean logAppend(String name, String text) {
            if (!pageTrusted() || !safeLogName(name) || text == null) return false;
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(logDir(), name + ".jsonl"), true)) {
                o.write(LogCrypt.encodeText(text).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            } catch (Exception e) { return false; }
            pruneLogs();
            return true;
        }

        /** Keep total log storage under ~150 MB by deleting the oldest sessions first. */
        private void pruneLogs() {
            java.io.File[] fs = logDir().listFiles();
            if (fs == null) return;
            long total = 0; for (java.io.File f : fs) total += f.length();
            if (total < 150L * 1024 * 1024) return;
            java.util.Arrays.sort(fs, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
            for (java.io.File f : fs) { if (total < 120L * 1024 * 1024) break; total -= f.length(); f.delete(); }
        }

        @JavascriptInterface
        public String logList() {
            if (!pageTrusted()) return "[]";
            try {
                org.json.JSONArray arr = new org.json.JSONArray();
                java.io.File[] fs = logDir().listFiles();
                if (fs != null) {
                    java.util.Arrays.sort(fs, (a, b) -> Long.compare(b.lastModified(), a.lastModified()));
                    for (java.io.File f : fs) {
                        if (!f.getName().endsWith(".jsonl")) continue;
                        org.json.JSONObject o = new org.json.JSONObject();
                        o.put("name", f.getName().substring(0, f.getName().length() - 6));
                        o.put("bytes", f.length());
                        o.put("mtime", f.lastModified());
                        arr.put(o);
                    }
                }
                return arr.toString();
            } catch (Exception e) { return "[]"; }
        }

        /** One standalone drive log, so the home server can file it. Empty if missing or over 4 MB. */
        @JavascriptInterface
        public String logRead(String name) {
            if (!pageTrusted() || !safeLogName(name)) return "";
            java.io.File f = new java.io.File(logDir(), name + ".jsonl");
            if (!f.isFile() || f.length() > 4L * 1024 * 1024) return "";
            try {
                return LogCrypt.decodeText(new String(java.nio.file.Files.readAllBytes(f.toPath()), java.nio.charset.StandardCharsets.UTF_8));
            } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public void logDelete(String name) {
            if (!pageTrusted() || !safeLogName(name)) return;
            new java.io.File(logDir(), name + ".jsonl").delete();
        }

        /** format: "jsonl" (raw, one JSON object per line) or "csv" (wide table, one column per PID). */
        @JavascriptInterface
        public void logShare(String name, String format) {
            if (!pageTrusted() || !safeLogName(name)) return;
            runOnUiThread(() -> {
                try {
                    java.io.File src = new java.io.File(logDir(), name + ".jsonl");
                    if (!src.exists()) { Toast.makeText(MainActivity.this, "Log not found", Toast.LENGTH_SHORT).show(); return; }
                    java.io.File out = src;
                    String mime = "application/x-ndjson";
                    if ("csv".equals(format)) {
                        java.io.File dir = new java.io.File(getCacheDir(), "exports");
                        if (!dir.exists()) dir.mkdirs();
                        out = new java.io.File(dir, name + ".csv");
                        writeCsv(src, out);
                        mime = "text/csv";
                    } else {
                        java.io.File dir = new java.io.File(getCacheDir(), "exports");
                        if (!dir.exists()) dir.mkdirs();
                        out = new java.io.File(dir, name + ".jsonl");
                        // Exports are always readable plain text (never the encrypted form); GPS can be removed on request.
                        String plain = LogCrypt.decodeText(new String(java.nio.file.Files.readAllBytes(src.toPath()), java.nio.charset.StandardCharsets.UTF_8));
                        if (sec().getBoolean("sec_strip_gps", false)) plain = stripGpsLines(plain);
                        java.nio.file.Files.write(out.toPath(), plain.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }
                    Uri uri = androidx.core.content.FileProvider.getUriForFile(MainActivity.this, "com.pinoutai.app.logs", out);
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType(mime);
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    send.putExtra(Intent.EXTRA_SUBJECT, "PinoutAI drive log " + name);
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(send, "Share drive log"));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Share failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
        }

        private void writeCsv(java.io.File src, java.io.File dst) throws Exception {
            final boolean stripGps = sec().getBoolean("sec_strip_gps", false);
            java.util.LinkedHashSet<String> cols = new java.util.LinkedHashSet<>();
            java.util.List<org.json.JSONObject> rows = new java.util.ArrayList<>();
            try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.StringReader(LogCrypt.decodeText(new String(java.nio.file.Files.readAllBytes(src.toPath()), java.nio.charset.StandardCharsets.UTF_8))))) {
                String line;
                while ((line = r.readLine()) != null) {
                    line = line.trim(); if (line.isEmpty()) continue;
                    try {
                        org.json.JSONObject o = new org.json.JSONObject(line);
                        if (!"sample".equals(o.optString("type", "sample"))) continue;
                        org.json.JSONObject p = o.optJSONObject("pids");
                        if (p != null) { java.util.Iterator<String> it = p.keys(); while (it.hasNext()) { String k = it.next(); if (!(stripGps && GPS_KEY.matcher(k).matches())) cols.add(k); } }
                        rows.add(o);
                    } catch (Exception ignored) {}
                }
            }
            try (java.io.Writer w = new java.io.OutputStreamWriter(new java.io.FileOutputStream(dst), java.nio.charset.StandardCharsets.UTF_8)) {
                StringBuilder h = new StringBuilder("timestamp,dtcs");
                for (String c : cols) h.append(',').append(c);
                w.write(h.append('\n').toString());
                for (org.json.JSONObject o : rows) {
                    StringBuilder sb = new StringBuilder();
                    sb.append(o.optString("ts")).append(',');
                    org.json.JSONArray d = o.optJSONArray("dtcs");
                    StringBuilder ds = new StringBuilder();
                    if (d != null) for (int i = 0; i < d.length(); i++) { if (i > 0) ds.append(' '); ds.append(d.optString(i)); }
                    sb.append(ds);
                    org.json.JSONObject p = o.optJSONObject("pids");
                    for (String c : cols) { sb.append(','); if (p != null && p.has(c) && !p.isNull(c)) sb.append(p.opt(c).toString().replace(",", ";")); }
                    w.write(sb.append('\n').toString());
                }
            }
        }

        @JavascriptInterface
        public String getVersion() {
            return "3.0.0-PinoutAI";
        }

        @JavascriptInterface
        public void startVoiceInput() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault());
                    i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to PinoutAI…");
                    startActivityForResult(i, REQ_VOICE_INPUT);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Voice input unavailable: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public String getObdBaseUrl() {
            return "http://127.0.0.1:8766";
        }

        @JavascriptInterface
        public void startObd() {
            if (!pageTrusted()) return;
            PinoutCoreService.startEngine(MainActivity.this);
        }

        @JavascriptInterface
        public boolean startMic() {
            if (!pageTrusted()) return false;
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_PERMS));
                return false;
            }
            return startNativeMic();
        }

        @JavascriptInterface
        public void stopMic() {
            stopNativeMic();
        }

        /** While a reply plays (or the talk button is held), ask other apps to turn down. */
        @JavascriptInterface
        public void setSpeaking(boolean speaking) {
            if (!pageTrusted()) return;
            runOnUiThread(() -> duckOthers(speaking));
        }

        /** busy: a question is being answered. live: hands-free call, so headset buttons come here. */
        @JavascriptInterface
        public void setActivity(boolean busy, boolean live) {
            if (!pageTrusted()) return;
            Intent i = new Intent(MainActivity.this, PinoutCoreService.class);
            i.setAction(PinoutCoreService.ACTION_ACTIVITY);
            i.putExtra(PinoutCoreService.EXTRA_BUSY, busy);
            i.putExtra(PinoutCoreService.EXTRA_LIVE, live);
            try { startService(i); } catch (Exception ignored) {}
        }

        /** Proof that a clear-codes request comes from the app's own screen. */
        @JavascriptInterface
        public String obdClearToken() {
            return pageTrusted() ? PinoutCoreService.clearToken : "";
        }

        /** The web view can't download files, so the app saves them to Downloads and offers to share. */
        @JavascriptInterface
        public boolean saveFile(String name, String base64, String mime) {
            if (!pageTrusted() || name == null || base64 == null) return false;
            try {
                String safe = name.replaceAll("[^A-Za-z0-9._ -]", "_");
                android.content.ContentValues values = new android.content.ContentValues();
                values.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, safe);
                values.put(android.provider.MediaStore.Downloads.MIME_TYPE, mime);
                Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return false;
                try (java.io.OutputStream out = getContentResolver().openOutputStream(uri)) {
                    out.write(Base64.decode(base64, Base64.DEFAULT));
                }
                runOnUiThread(() -> {
                    Intent send = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(send, safe));
                });
                return true;
            } catch (Exception e) {
                android.util.Log.w("PinoutCore", "saveFile failed: " + e);
                return false;
            }
        }

        /** Opens Android's print screen for a report, where "Save as PDF" is one of the printers. */
        @JavascriptInterface
        public boolean printReport(String title, String html) {
            if (!pageTrusted() || html == null) return false;
            runOnUiThread(() -> {
                printView = new WebView(MainActivity.this);   // held until the print job has its pages
                printView.getSettings().setJavaScriptEnabled(false);
                printView.setWebViewClient(new android.webkit.WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        android.print.PrintManager printer = (android.print.PrintManager) getSystemService(PRINT_SERVICE);
                        printer.print(title, view.createPrintDocumentAdapter(title), new android.print.PrintAttributes.Builder().build());
                    }
                });
                printView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
            });
            return true;
        }

        /** Opens the OBD bridge's own screen, where Android permissions are granted. */
        @JavascriptInterface
        public boolean openObdApp() {
            if (!pageTrusted()) return false;
            try {
                startActivity(new Intent(MainActivity.this, com.pinoutai.app.bridge.SetupActivity.class));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean startObdBridge() {
            return sendObdBridge("com.pinoutai.app.START", true);
        }

        @JavascriptInterface
        public boolean stopObdBridge() {
            return sendObdBridge("com.pinoutai.app.STOP", false);
        }

        private boolean sendObdBridge(String action, boolean foreground) {
            if (!pageTrusted()) return false;
            try {
                Intent i = new Intent(action).setClassName(getPackageName(), "com.pinoutai.app.bridge.ObdBridgeService");
                android.content.ComponentName c = (foreground && Build.VERSION.SDK_INT >= 26)
                        ? startForegroundService(i) : startService(i);
                return c != null;
            } catch (Exception e) {
                android.util.Log.w("PinoutCore", "OBD bridge " + action + " failed: " + e);
                return false;
            }
        }

        @JavascriptInterface
        public void stopObd() {
            if (!pageTrusted()) return;
            PinoutCoreService.stopEngine(MainActivity.this);
        }

        @JavascriptInterface
        public void speakNative(String text) {
            if (nativeTts != null && text != null && !text.trim().isEmpty()) {
                nativeTts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "m_" + System.currentTimeMillis());
            }
        }

        @JavascriptInterface
        public void stopNativeSpeech() {
            if (nativeTts != null) nativeTts.stop();
        }

        /**
         * v285: is another app playing music? Backs the music-aware mic sleep —
         * the page briefly pauses its own keepalive stream before calling this,
         * so AudioService only reports external players.
         */
        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public boolean musicActive() {
            if (!pageTrusted()) return false;
            try {
                if (mainAudio == null) mainAudio = (AudioManager) getSystemService(AUDIO_SERVICE);
                return mainAudio != null && mainAudio.isMusicActive();
            } catch (Exception e) {
                return false;
            }
        }

        /**
         * v285: the page reports mic open/closed. While busy the core service
         * holds transient GAIN focus (clean capture path, music ducks); on
         * release, music goes back to full quality on Bluetooth A2DP.
         */
        @JavascriptInterface
        public void setMicActive(boolean active) {
            if (!pageTrusted()) return;
            Intent i = new Intent(MainActivity.this, PinoutCoreService.class);
            i.setAction(PinoutCoreService.ACTION_VOICE_BUSY);
            i.putExtra(PinoutCoreService.EXTRA_VOICE_BUSY, active);
            try {
                if (Build.VERSION.SDK_INT >= 26) startForegroundService(i);
                else startService(i);
            } catch (Exception e) {
                try { startService(i); } catch (Exception ignored) {}
            }
        }

        @JavascriptInterface
        public void openModeSwitcher() {
            if (!pageTrusted()) return;
            runOnUiThread(MainActivity.this::showModeSwitcherDialog);
        }

        @JavascriptInterface
        public void retryLoad() {
            runOnUiThread(MainActivity.this::loadServerPage);
        }

        @JavascriptInterface
        public void loadStandalone() {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                // P5: explicit user choice from the recovery page — remember it.
                // KEY_SERVER_URL keeps the http server URL (never the file:// URL).
                getSharedPreferences(PREFS, MODE_PRIVATE).edit().putBoolean(KEY_FORCE_STANDALONE, true).apply();
                android.util.Log.i("PinoutProbe", "loadStandalone (recovery page) -> standalone, force_standalone=true");
                modeOffline = true;
                webView.loadUrl(STANDALONE_URL);
                startProbeLoop();
            });
        }

        @JavascriptInterface
        public String getServerState() {
            if (!pageTrusted()) return "";
            return buildProbeJson();
        }

        @JavascriptInterface
        public void goOnline() {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                getSharedPreferences(PREFS, MODE_PRIVATE).edit().putBoolean(KEY_FORCE_STANDALONE, false).apply();
                android.util.Log.i("PinoutProbe", "goOnline -> server page");
                loadServerPage();
            });
        }

        @JavascriptInterface
        public void goStandalone() {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                android.util.Log.i("PinoutProbe", "goStandalone -> standalone (force_standalone unchanged)");
                modeOffline = true;
                webView.loadUrl(STANDALONE_URL);
                startProbeLoop();
            });
        }

        @JavascriptInterface
        public void openTailscale() {
            runOnUiThread(() -> {
                try {
                    Intent i = getPackageManager().getLaunchIntentForPackage("com.tailscale.ipn");
                    if (i != null) startActivity(i);
                    else Toast.makeText(MainActivity.this, "Tailscale app not installed", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Could not open Tailscale", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public String getLastLocation() {
            Location l = readBestLastLocation();
            if (l == null) return "";
            return String.format(Locale.US,
                    "{\"lat\":%.7f,\"lon\":%.7f,\"speed\":%.3f,\"heading\":%.2f,\"acc\":%.1f}",
                    l.getLatitude(), l.getLongitude(),
                    l.hasSpeed() ? l.getSpeed() : -1.0,
                    l.hasBearing() ? l.getBearing() : -1.0,
                    l.hasAccuracy() ? l.getAccuracy() : 999.0);
        }

        @JavascriptInterface
        public void startNativeGps() {
            runOnUiThread(MainActivity.this::startNativeLocationUpdates);
        }

        @JavascriptInterface
        public void stopNativeGps() {
            runOnUiThread(MainActivity.this::stopNativeLocationUpdates);
        }

        @JavascriptInterface
        public void launchGoogleMaps(String destination) {
            runOnUiThread(() -> {
                String q = destination == null ? "" : destination.trim();
                if (q.isEmpty()) return;
                try {
                    Uri navUri = Uri.parse("google.navigation:q=" + Uri.encode(q) + "&mode=d");
                    Intent i = new Intent(Intent.ACTION_VIEW, navUri);
                    i.setPackage("com.google.android.apps.maps");
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    try {
                        Uri webUri = Uri.parse("https://www.google.com/maps/dir/?api=1&destination=" + Uri.encode(q) + "&travelmode=driving");
                        Intent fallback = new Intent(Intent.ACTION_VIEW, webUri);
                        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(fallback);
                    } catch (Exception ignored) {
                        Toast.makeText(MainActivity.this, "Could not launch Maps", Toast.LENGTH_SHORT).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void shareText(String title, String text) {
            runOnUiThread(() -> {
                try {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    if (title != null && !title.trim().isEmpty()) {
                        send.putExtra(Intent.EXTRA_SUBJECT, title.trim());
                    }
                    send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    Intent chooser = Intent.createChooser(send, title != null && !title.trim().isEmpty() ? title : "Share PinoutAI Report");
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(chooser);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Share failed: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void loadServerUrl(String url) {
            if (!pageTrusted()) return;
            runOnUiThread(() -> {
                String u = url == null ? "" : url.trim();
                if (u.isEmpty() || strictBlocks(u)) { Toast.makeText(MainActivity.this, "That address is not allowed (empty, or plain http in strict mode)", Toast.LENGTH_LONG).show(); return; }
                rememberServer(u);
                webView.loadUrl(u);
                Toast.makeText(MainActivity.this, "Loading " + u, Toast.LENGTH_SHORT).show();
            });
        }
    }
}
