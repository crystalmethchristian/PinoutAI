package com.pinoutai.app;

import android.content.Context;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.view.KeyEvent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * PinoutAI v3.0.0 Unified Native Foreground Service:
 * 1) Real Android MediaSession + AudioFocus + WakeLock (lock-screen audio & Bluetooth headphone taps).
 * 2) Universal Car OBD-II Engine on 127.0.0.1:8766 (Classic SPP + BLE GATT):
 *    - PinOut 10-protocol hunter (ATSP0 -> 6,7,8,9,3,4,5,1,2) + slow K-Line retries
 *    - 0100 / 0120 / 0140 supported-PID bitmask discovery + 5-miss auto-backoff
 *    - Auto-fallback 01xx1 fast-frame hint + per-PID tiered scheduler + Focused Polling + /config
 *    - ISO-TP multi-frame VIN reader (0902) + offline WMI/Year decoder
 *    - Mode 21/22 + ATCEA extended CAN + on-device PinOut formula/bitfield evaluator
 *    - Driver-only Mode 04 clear-dtcs with mandatory confirm=YES + pre-clear snapshot
 * 3) Bundled PinOut SQLite DB (28k+ brand signals & 18k+ DTCs) via /brand-signals, /dtc-lookup, /dtc-search.
 */
public class PinoutCoreService extends Service {
    public static final String ACTION_START = "com.pinoutai.app.START";
    public static final String ACTION_STOP = "com.pinoutai.app.STOP";
    public static final String ACTION_OBD_START = "com.pinoutai.app.OBD_START";
    public static final String ACTION_OBD_STOP = "com.pinoutai.app.OBD_STOP";
    public static final String ACTION_HEADPHONE_TAP = "com.pinoutai.app.HEADPHONE_TAP";
    public static final String ACTION_VOICE_BUSY = "com.pinoutai.app.VOICE_BUSY";
    public static final String ACTION_FOCUS_LOST = "com.pinoutai.app.FOCUS_LOST";
    public static final String EXTRA_VOICE_BUSY = "voice_busy";
    public static final String ACTION_ACTIVITY = "com.pinoutai.app.ACTIVITY";
    public static final String EXTRA_BUSY = "busy";
    public static final String EXTRA_LIVE = "live";
    private volatile boolean answering = false;
    private volatile boolean liveCall = false;
    public static final String EXTRA_STATUS_TEXT = "status_text";

    private static final String CHANNEL_ID = "pinoutai_core_channel";
    private static final int NOTIF_ID = 9125;
    private static final int OBD_HTTP_PORT = 8766;
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private static final int MAX_SERIES = 1200;

    private MediaSession mediaSession;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private volatile boolean fgEntered = false;
    private volatile boolean fgWithMic = false;
    private PowerManager.WakeLock wakeLock;
    private SQLiteDatabase packDb;

    private volatile long searchingSince = 0;
    /** Handed only to the app's own pages; a web page or another app can't guess it. */
    static final String clearToken = java.util.UUID.randomUUID().toString();
    private volatile boolean httpRunning = false;
    // Trips recorded in standalone mode, with the same rules as the OBD bridge.
    private volatile long rpmOkMs = 0;
    private volatile long ecuSeenMs = 0;
    private volatile long speedOkMs = 0;

    private volatile boolean obdEnabled = false;
    private volatile boolean btConnected = false;
    private volatile String adapterName = "";
    private volatile String selectedAddress = "";
    private volatile String selectedTransport = "auto"; // "auto" | "spp" | "ble"
    private volatile String activeTransport = "";
    private volatile String vehicleVin = "";
    private volatile String vehicleLabel = "";
    private volatile String protocolCode = "";
    private volatile String protocolName = "";
    private volatile long supportedPidMask = 0L;
    private volatile long supportedPidMask21 = 0L;
    private volatile long supportedPidMask41 = 0L;
    private volatile String lastError = "";
    private volatile String mpgSource = "";
    private volatile int emptyPidCycles = 0;

    // Speed & Per-PID Tuner Config
    private volatile int cfgCycleMinMs = 50;
    private volatile int cfgAdaptiveTiming = 2;
    private volatile boolean cfgFastFrameCount = true;
    private volatile boolean fastFrameAutoDisabled = false;
    private volatile String cfgProtocolOverride = "0";
    private volatile boolean cfgFocusedMode = false;
    private volatile Set<String> cfgFocusedPids = ConcurrentHashMap.newKeySet();
    private final Map<String, Integer> cfgPidIntervals = new ConcurrentHashMap<>();
    private final Map<String, Boolean> cfgPidEnabled = new ConcurrentHashMap<>();
    private final Map<String, Long> pidLastPolledMs = new ConcurrentHashMap<>();
    private final Map<String, Integer> pidMissCount = new ConcurrentHashMap<>();
    private final Map<String, Long> pidBackoffUntilMs = new ConcurrentHashMap<>();
    private volatile double livePollHz = 0.0;
    private volatile int liveCycleMs = 0;
    private volatile double livePidsPerSec = 0.0;
    private volatile long latestTsMs = 0L;
    private volatile boolean pendingElmReapply = false;
    private volatile boolean pendingProtocolRehunt = false;

    private final ConcurrentHashMap<String, Double> latestPids = new ConcurrentHashMap<>();
    private final LinkedList<JSONObject> seriesRing = new LinkedList<>();
    private final Object btLock = new Object();

    private ServerSocket serverSocket;
    private BluetoothSocket btSocket;
    private InputStream btIn;
    private OutputStream btOut;

    @Override
    public void onCreate() {
        super.onCreate();
        appCtx = getApplicationContext();
        CrashLog.install(this);
        LogCrypt.configureFrom(this);
        initDefaultPidConfig();
        createChannel();
        initMediaSession();
        new Thread(this::initPackDb, "PinoutDbInit").start();
        startObdHttpServer();
    }

    /**
     * Start foreground with only the service types whose runtime permission is currently granted.
     * Android 14+ throws SecurityException if a declared type's prerequisite permission is missing,
     * and requires the microphone type for background mic capture (screen locked / app backgrounded).
     */
    private boolean enterForeground(String statusTxt) {
        Notification n = buildNotification(statusTxt);
        fgWithMic = liveCall && hasMicPermission();
        if (Build.VERSION.SDK_INT < 29) {
            try { startForeground(NOTIF_ID, n); return true; } catch (Exception e) { return false; }
        }
        int types = android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK;
        boolean btOk = Build.VERSION.SDK_INT < 31
                || checkSelfPermission(android.Manifest.permission.BLUETOOTH_CONNECT) == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (btOk) types |= android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE;
        boolean micOk = checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (micOk && liveCall) types |= android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
        try {
            startForeground(NOTIF_ID, n, types);
            return true;
        } catch (Exception first) {
            android.util.Log.w("PinoutCore", "startForeground(" + types + ") failed: " + first);
        }
        try {
            // Fallback: media playback only (keeps audio alive; no mic/BT type).
            startForeground(NOTIF_ID, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            return true;
        } catch (Exception second) {
            android.util.Log.e("PinoutCore", "startForeground fallback failed: " + second);
            return false;
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;
        if (ACTION_HEADPHONE_TAP.equals(action)) {
            // Notification "Mute" button: same path as a headphone tap (toggles mute in the page).
            broadcastHeadphoneTap();
            return START_STICKY;
        }
        if (ACTION_VOICE_BUSY.equals(action)) {
            // v285: the page reports the mic opened/closed — hold transient audio
            // focus only while the mic is actually in use. Music-aware sleep lives
            // in app.js; the service just follows the mic state.
            // Started with startForegroundService, so it must go foreground before leaving it.
            if (!fgEntered) fgEntered = enterForeground("Microphone in use");
            handleVoiceBusy(intent != null && intent.getBooleanExtra(EXTRA_VOICE_BUSY, false));
            updateForeground();
            return startMode();
        }
        if (ACTION_ACTIVITY.equals(action)) {
            answering = intent.getBooleanExtra(EXTRA_BUSY, false);
            boolean live = intent.getBooleanExtra(EXTRA_LIVE, false);
            if (live != liveCall) {
                liveCall = live;
                showMediaControls(live);
            }
            updateWakeLock();
            return startMode();
        }
        if (ACTION_STOP.equals(action)) {
            obdEnabled = false;
            answering = false;
            if (liveCall) {
                broadcastHeadphoneTap();   // mutes the page's open mic
                liveCall = false;
                showMediaControls(false);
            }
            if (com.pinoutai.app.bridge.ObdBridgeService.isRunning()) stopEngine(this);
            updateWakeLock();
            stopForeground(true);
            fgEntered = false;
            stopSelf();
            return START_NOT_STICKY;
        }

        updateWakeLock();
        return startMode();
    }

    private boolean hasMicPermission() {
        return checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    private int startMode() {
        return needsForeground() ? START_STICKY : START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        obdEnabled = false;
        httpRunning = false;
        try { httpPool.shutdownNow(); } catch (Exception ignored) {}
        try { if (serverSocket != null) serverSocket.close(); } catch (Exception ignored) {}
        try { if (packDb != null) packDb.close(); } catch (Exception ignored) {}
        try { if (mediaSession != null) { mediaSession.setActive(false); mediaSession.release(); } } catch (Exception ignored) {}
        try { if (audioManager != null && focusRequest != null && Build.VERSION.SDK_INT >= 26) audioManager.abandonAudioFocusRequest(focusRequest); } catch (Exception ignored) {}
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void initDefaultPidConfig() {
        if (!cfgPidIntervals.isEmpty()) return;
        for (String k : new String[]{"rpm", "speed_mph", "load_pct", "throttle_pct", "map_kpa", "maf_gps", "fuel_rate_lph"}) {
            cfgPidIntervals.put(k, 150); cfgPidEnabled.put(k, true);
        }
        for (String k : new String[]{"stft_b1_pct", "ltft_b1_pct", "stft_b2_pct", "ltft_b2_pct", "fuel_rail_psi", "cmd_lambda",
                "o2_b1s1_v", "o2_b2s1_v", "o2_b1s2_v", "o2_b2s2_v"}) {
            cfgPidIntervals.put(k, 1000); cfgPidEnabled.put(k, true);
        }
        for (String k : new String[]{"coolant_f", "voltage_v", "iat_f", "oil_temp_f"}) {
            cfgPidIntervals.put(k, 2500); cfgPidEnabled.put(k, true);
        }
        for (String k : new String[]{"mil_on", "baro_kpa", "fuel_level_pct"}) {
            cfgPidIntervals.put(k, 10000); cfgPidEnabled.put(k, true);
        }
        for (String k : new String[]{"rpm", "coolant_f", "voltage_v", "load_pct", "speed_mph", "map_kpa"}) {
            cfgFocusedPids.add(k);
        }
    }

    private void initPackDb() {
        try {
            File dbFile = new File(getFilesDir(), "pinout_mobile.db");
            File verFile = new File(getFilesDir(), "pinout_mobile.ver");
            String assetVer = "";
            try (BufferedReader vr = new BufferedReader(new InputStreamReader(getAssets().open("pinout_mobile.ver"), StandardCharsets.UTF_8))) {
                String line = vr.readLine();
                if (line != null) assetVer = line.trim();
            } catch (Exception ignored) {}
            String diskVer = "";
            if (verFile.exists()) {
                try (BufferedReader dr = new BufferedReader(new InputStreamReader(new FileInputStream(verFile), StandardCharsets.UTF_8))) {
                    String line = dr.readLine();
                    if (line != null) diskVer = line.trim();
                } catch (Exception ignored) {}
            }
            if (!dbFile.exists() || (!assetVer.isEmpty() && !assetVer.equals(diskVer))) {
                try (InputStream is = getAssets().open("pinout_mobile.db");
                     FileOutputStream os = new FileOutputStream(dbFile)) {
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = is.read(buf)) > 0) os.write(buf, 0, n);
                }
                try (FileOutputStream vos = new FileOutputStream(verFile)) {
                    vos.write(assetVer.getBytes(StandardCharsets.UTF_8));
                }
            }
            packDb = SQLiteDatabase.openDatabase(dbFile.getAbsolutePath(), null, SQLiteDatabase.OPEN_READONLY);
        } catch (Exception ignored) {}
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "PinoutAI Voice & OBD", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Keeps PinoutAI voice & Bluetooth OBD-II active while screen is locked");
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    private Notification buildNotification(String text) {
        Intent openIntent = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, openIntent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        Intent stopIntent = new Intent(this, PinoutCoreService.class).setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(this, 1, stopIntent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Intent muteIntent = new Intent(this, PinoutCoreService.class).setAction(ACTION_HEADPHONE_TAP);
        PendingIntent mutePi = PendingIntent.getService(this, 2, muteIntent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (liveCall) b.addAction(new Notification.Action.Builder(null, "Mute / Unmute", mutePi).build());
        b.addAction(new Notification.Action.Builder(null, "Stop", stopPi).build());
        return b.setContentTitle("PinoutAI")
                .setContentText(text)
                .setSmallIcon(android.R.drawable.ic_btn_speak_now)
                .setContentIntent(pi)
                .setOngoing(true)
                .build();
    }

    private void acquireWakeLock() {
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "PinoutAI::CoreWakeLock");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire();
            }
        } catch (Exception ignored) {}
    }

    /** Keep the CPU awake only while there is something to do; otherwise let the phone sleep. */
    private synchronized void updateWakeLock() {
        boolean needed = obdEnabled || answering || liveCall;
        boolean held = wakeLock != null && wakeLock.isHeld();
        if (needed && !held) acquireWakeLock();
        else if (!needed && held) {
            try { wakeLock.release(); } catch (Exception ignored) {}
        }
        updateForeground();
    }

    private boolean needsForeground() {
        return obdEnabled || answering || liveCall || PinoutCarAppService.carActive;
    }

    private String statusText() {
        if (liveCall) return "Hands-free call on";
        if (answering) return "Answering\u2026";
        if (obdEnabled) return btConnected ? "Reading the car" : "Looking for the OBD adapter";
        return "Android Auto dashboard";
    }

    /** No notification while idle. The local server still runs while the app is open. */
    private synchronized void updateForeground() {
        if (!needsForeground()) {
            if (fgEntered) {
                stopForeground(true);
                fgEntered = false;
            }
            return;
        }
        // Re-enter only when the microphone need changes: Android refuses the mic type from
        // the background, so a needless re-entry there would take the mic away.
        if (!fgEntered || fgWithMic != (liveCall && hasMicPermission())) {
            fgEntered = enterForeground(statusText());
        } else {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.notify(NOTIF_ID, buildNotification(statusText()));
        }
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        if (!needsForeground()) stopSelf();
        super.onTaskRemoved(rootIntent);
    }

    /**
     * Headset and stereo buttons belong to this app only during a hands-free call. A session
     * that always claims to be playing takes them from music and shows a seek bar in the car.
     */
    private void showMediaControls(boolean on) {
        if (mediaSession == null) return;
        try {
            mediaSession.setPlaybackState(new PlaybackState.Builder()
                    .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
                    .setState(on ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_NONE, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1.0f)
                    .build());
            mediaSession.setActive(on);
        } catch (Exception ignored) {}
    }

    private void initMediaSession() {
        try {
            // v285: audio focus discipline — the old code grabbed AUDIOFOCUS_GAIN
            // with USAGE_VOICE_COMMUNICATION at boot and held it forever, so music
            // apps ducked/rerouted around a permanently "talking" PinoutAI and
            // Bluetooth flipped to the headset profile. Focus is now requested
            // only by handleVoiceBusy() while the page reports the mic is
            // actually open, and released when it closes.
            audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
            mediaSession = new MediaSession(this, "PinoutAISession");
            mediaSession.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
            mediaSession.setPlaybackState(new PlaybackState.Builder()
                    .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
                    .setState(PlaybackState.STATE_PLAYING, 0, 1.0f)
                    .build());
            mediaSession.setCallback(new MediaSession.Callback() {
                @Override public void onPlay() { broadcastHeadphoneTap(); }
                @Override public void onPause() { broadcastHeadphoneTap(); }
                @Override public void onStop() { broadcastHeadphoneTap(); }
                @Override
                public boolean onMediaButtonEvent(Intent mediaButtonIntent) {
                    KeyEvent ke = mediaButtonIntent.getParcelableExtra(Intent.EXTRA_KEY_EVENT);
                    if (ke != null && ke.getAction() == KeyEvent.ACTION_DOWN) {
                        int code = ke.getKeyCode();
                        if (code == KeyEvent.KEYCODE_HEADSETHOOK || code == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE
                                || code == KeyEvent.KEYCODE_MEDIA_PLAY || code == KeyEvent.KEYCODE_MEDIA_PAUSE) {
                            broadcastHeadphoneTap();
                            return true;
                        }
                    }
                    return super.onMediaButtonEvent(mediaButtonIntent);
                }
            });
            showMediaControls(false);
        } catch (Exception ignored) {}
    }

    private void broadcastHeadphoneTap() {
        Intent i = new Intent(ACTION_HEADPHONE_TAP);
        i.setPackage(getPackageName());
        sendBroadcast(i);
    }

    // --- v285: audio focus discipline (see initMediaSession note) ---
    // Busy = the page has the mic open. Transient MAY_DUCK keeps the capture
    // path clean (music ducks while the user talks) and releases the moment
    // the mic sleeps, so music returns to full-quality A2DP.
    private void handleVoiceBusy(boolean busy) {
        if (audioManager == null) audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (audioManager == null || Build.VERSION.SDK_INT < 26) return;
        if (busy) {
            if (focusRequest != null) return; // already held
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ASSISTANT)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build();
            focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(attrs)
                    .setOnAudioFocusChangeListener(this::onVoiceFocusChange)
                    .build();
            int res = audioManager.requestAudioFocus(focusRequest);
            android.util.Log.d("PinoutFocus", "mic focus request busy -> " + res);
            if (res != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) focusRequest = null;
        } else {
            if (focusRequest != null) {
                audioManager.abandonAudioFocusRequest(focusRequest);
                focusRequest = null;
                android.util.Log.d("PinoutFocus", "mic focus abandoned");
            }
        }
    }

    private void onVoiceFocusChange(int change) {
        android.util.Log.d("PinoutFocus", "focus change: " + change);
        if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            focusRequest = null;
            // Tell the page: another app grabbed focus while the mic was open.
            Intent i = new Intent(ACTION_FOCUS_LOST);
            i.setPackage(getPackageName());
            sendBroadcast(i);
        }
    }

    private final java.util.concurrent.atomic.AtomicBoolean obdLoopRunning = new java.util.concurrent.atomic.AtomicBoolean(false);


    // Origins allowed to call the loopback API from a browser/WebView context.
    // file:// pages send "null"; the PinoutAI home server page is served from the tailnet.
    private static final String[] ALLOWED_ORIGINS = {
            "null",
            "http://127.0.0.1:8766",
            "http://localhost:8766"
    };
    private final java.util.concurrent.ExecutorService httpPool = java.util.concurrent.Executors.newFixedThreadPool(6);

    private static volatile android.content.Context appCtx;

    private static boolean originAllowed(String origin) {
        if (origin == null || origin.isEmpty()) return true; // native / non-browser callers
        if ("https://app.pinoutai.invalid".equals(origin)) return true;     // the screen with no home server
        for (String o : ALLOWED_ORIGINS) if (o.equalsIgnoreCase(origin)) return true;
        android.content.Context c = appCtx;
        String paired = c == null ? "" : c.getSharedPreferences("pinoutai_prefs", MODE_PRIVATE).getString("server_origin", "");
        if (!paired.isEmpty() && (paired.equalsIgnoreCase(origin) || paired.replaceFirst(":\\d+$", "").equalsIgnoreCase(origin))) return true;
        return false;
    }

    // --- Local HTTP Server (127.0.0.1:8766) ---
    private void startObdHttpServer() {
        httpRunning = true;
        new Thread(() -> {
            while (httpRunning) {
                try {
                    serverSocket = new ServerSocket();
                    serverSocket.setReuseAddress(true);
                    serverSocket.bind(new java.net.InetSocketAddress(InetAddress.getByName("127.0.0.1"), OBD_HTTP_PORT), 16);
                    while (httpRunning) {
                        final Socket s = serverSocket.accept();
                        try { s.setSoTimeout(5000); } catch (Exception ignored) {}
                        try { httpPool.execute(() -> handleHttp(s)); }
                        catch (Exception rejected) { try { s.close(); } catch (Exception ignored) {} }
                    }
                } catch (Exception e) {
                    if (!httpRunning) break;
                    lastError = "Local API server restarting: " + e.getMessage();
                    try { Thread.sleep(2000); } catch (InterruptedException ie) { break; }
                } finally {
                    try { if (serverSocket != null) serverSocket.close(); } catch (Exception ignored) {}
                }
            }
        }, "PinoutHttp").start();
    }

    private static void writeSimple(OutputStream out, int code, String reason, String origin) throws java.io.IOException {
        String h = "HTTP/1.1 " + code + " " + reason + "\r\nContent-Length: 0\r\nConnection: close\r\n"
                + (origin != null && originAllowed(origin) && !origin.isEmpty() ? "Access-Control-Allow-Origin: " + origin + "\r\n" : "")
                + "\r\n";
        out.write(h.getBytes(StandardCharsets.US_ASCII));
        out.flush();
    }

    private static String qParam(String query, String key) {
        if (query == null || query.isEmpty()) return "";
        for (String pair : query.split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0 && pair.substring(0, eq).equals(key)) {
                try { return URLDecoder.decode(pair.substring(eq + 1), "UTF-8"); } catch (Exception e) { return pair.substring(eq + 1); }
            }
        }
        return "";
    }

    private void handleHttp(Socket s) {
        try (Socket sock = s;
             BufferedReader in = new BufferedReader(new InputStreamReader(sock.getInputStream(), StandardCharsets.UTF_8));
             OutputStream out = sock.getOutputStream()) {
            String reqLine = in.readLine();
            if (reqLine == null) return;
            if (reqLine.length() > 4096) { writeSimple(out, 414, "URI Too Long", null); return; }
            String[] parts = reqLine.split(" ");
            String method = parts.length >= 1 ? parts[0].toUpperCase(Locale.US) : "GET";
            String fullPath = parts.length >= 2 ? parts[1] : "/";
            int qIdx = fullPath.indexOf('?');
            String path = qIdx >= 0 ? fullPath.substring(0, qIdx) : fullPath;
            String query = qIdx >= 0 ? fullPath.substring(qIdx + 1) : "";

            int contentLen = 0;
            String h;
            String origin = null, hostHdr = null;
            int hdrCount = 0;
            while ((h = in.readLine()) != null && !h.isEmpty()) {
                if (++hdrCount > 64 || h.length() > 8192) { writeSimple(out, 431, "Header Too Large", null); return; }
                String lh = h.toLowerCase(Locale.US);
                if (lh.startsWith("content-length:")) {
                    try { contentLen = Integer.parseInt(h.substring(15).trim()); } catch (Exception ignored) {}
                } else if (lh.startsWith("origin:")) {
                    origin = h.substring(7).trim();
                } else if (lh.startsWith("host:")) {
                    hostHdr = h.substring(5).trim().toLowerCase(Locale.US);
                }
            }
            // Block DNS-rebinding (Host must be loopback) and unknown web origins.
            if (hostHdr != null && !(hostHdr.equals("127.0.0.1:8766") || hostHdr.equals("localhost:8766")
                    || hostHdr.equals("127.0.0.1") || hostHdr.equals("localhost"))) {
                writeSimple(out, 403, "Forbidden", null); return;
            }
            if (!originAllowed(origin)) { writeSimple(out, 403, "Forbidden", null); return; }
            if (contentLen > 65535) { writeSimple(out, 413, "Payload Too Large", origin); return; }
            final String corsOrigin = (origin == null || origin.isEmpty()) ? "null" : origin;
            String reqBody = "";
            if (contentLen > 0 && contentLen < 65536) {
                char[] cbuf = new char[contentLen];
                int got = 0;
                while (got < contentLen) {
                    int n = in.read(cbuf, got, contentLen - got);
                    if (n < 0) break;
                    got += n;
                }
                reqBody = new String(cbuf, 0, got);
            }

            if ("OPTIONS".equals(method)) {
                String opt = "HTTP/1.1 204 No Content\r\nAccess-Control-Allow-Origin: " + corsOrigin + "\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                out.write(opt.getBytes(StandardCharsets.US_ASCII));
                out.flush();
                return;
            }

            JSONObject body = new JSONObject();
            if (isCarPath(path)) {
                body = carRequest(method, path, query, reqBody);
            } else if ("/brand-signals".equals(path)) {
                body = searchBrandSignals(qParam(query, "vehicle"), qParam(query, "q"), qParam(query, "cat"), qParam(query, "kind") + (qParam(query, "hdr").isEmpty() ? "" : "|" + qParam(query, "hdr")));
            } else if ("/dtc-lookup".equals(path)) {
                body = lookupDtcDb(qParam(query, "code"));
            } else if ("/modules".equals(path)) {
                body = listModules(qParam(query, "vehicle"));
            } else if ("/vehicles".equals(path)) {
                body = listVehicles();
            } else if ("/vin-decode".equals(path)) {
                body = decodeVin(qParam(query, "vin"));
            } else if ("/dtc-search".equals(path)) {
                body = searchDtcDb(qParam(query, "q"), qParam(query, "prefix"), 50);
            } else {
                body.put("ok", true);
                body.put("service", "PinoutAI v3.0.0 Universal Car Engine");
            }

            byte[] payload = body.toString().getBytes(StandardCharsets.UTF_8);
            String hdr = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: " + corsOrigin + "\r\nVary: Origin\r\nCache-Control: no-store\r\nContent-Length: " + payload.length + "\r\nConnection: close\r\n\r\n";
            out.write(hdr.getBytes(StandardCharsets.US_ASCII));
            out.write(payload);
            out.flush();
        } catch (Exception ignored) {}
    }

    // ---- one OBD engine: everything about the car is answered by the bridge service ----------
    private static final String BRIDGE_URL = "http://127.0.0.1:8765";

    private static boolean isCarPath(String path) {
        switch (path) {
            case "/status": case "/snapshot": case "/series": case "/dtcs": case "/readiness": case "/freezeframe":
            case "/clear-dtcs": case "/config": case "/query": case "/module-scan": case "/adapters": case "/connect":
            case "/adapter": case "/trigger": case "/monitor": case "/trends": case "/drive": case "/diag":
            case "/vehicle": case "/code-alert": case "/ford": case "/selftest":
            case "/write": case "/write-log":
                return true;
            default:
                return path.equals("/trips") || path.startsWith("/trips/");
        }
    }

    private JSONObject fromBridge(String method, String pathAndQuery, String body) {
        java.net.HttpURLConnection c = null;
        try {
            c = (java.net.HttpURLConnection) new java.net.URL(BRIDGE_URL + pathAndQuery).openConnection();
            c.setConnectTimeout(1500);
            // Ford probes and self-tests are header sweeps: a matrix can legitimately run a minute.
            c.setReadTimeout(150000);
            c.setRequestMethod(method);
            c.setRequestProperty(com.pinoutai.app.bridge.ObdBridgeService.INTERNAL_HEADER,
                    com.pinoutai.app.bridge.ObdBridgeService.internalToken);
            if ("POST".equals(method)) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                try (OutputStream os = c.getOutputStream()) { os.write(body.getBytes(StandardCharsets.UTF_8)); }
            }
            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8))) {
                char[] buf = new char[8192]; int n;
                while ((n = r.read(buf)) > 0) sb.append(buf, 0, n);
            }
            return new JSONObject(sb.toString());
        } catch (Exception e) {
            JSONObject off = new JSONObject();
            try { off.put("ok", false).put("connected", false).put("running", false).put("error", "OBD is not running. Tap OBD to connect."); }
            catch (Exception ignored) {}
            return off;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private JSONObject carRequest(String method, String path, String query, String reqBody) throws Exception {
        String target = query.isEmpty() ? path : path + "?" + query;
        if ("/code-alert".equals(path)) return com.pinoutai.app.bridge.ObdBridgeService.lastCodeAlert(this);
        boolean engine = com.pinoutai.app.bridge.ObdBridgeService.isRunning();
        if (!engine && (path.equals("/trips") || path.startsWith("/trips/"))) return savedTrips(method, path, query, reqBody);
        if ("/connect".equals(path)) return connectAdapterFromScreen(reqBody.trim().startsWith("{") ? new JSONObject(reqBody) : new JSONObject(), query);
        if ("/clear-dtcs".equals(path)) {
            JSONObject req = reqBody.trim().startsWith("{") ? new JSONObject(reqBody) : new JSONObject();
            String confirm = req.optString("confirm", qParam(query, "confirm"));
            if (!"POST".equals(method) || !clearToken.equals(req.optString("token"))) {
                return new JSONObject().put("ok", false).put("error", "Only the app's own screen can clear codes");
            }
            if (!"YES".equals(confirm) && !"CLEAR".equals(confirm)) {
                return new JSONObject().put("ok", false).put("error", "Driver confirmation required (confirm=YES)");
            }
            return fromBridge("POST", "/clear-dtcs", new JSONObject().put("confirm", "CLEAR").toString());
        }
        JSONObject out = fromBridge("POST".equals(method) ? "POST" : "GET", target, reqBody);
        if ("/status".equals(path) || "/snapshot".equals(path)) {
            String vin = out.optString("vin", "");
            if (!vin.isEmpty()) out.put("vehicle_label", vehicleLabelFor(vin));
            out.put("pack_db_ready", packDb != null && packDb.isOpen());
        }
        return out;
    }

    // Saved trips when the engine is stopped. Read fresh each time: the engine owns the file while it runs.
    private JSONObject savedTrips(String method, String path, String query, String reqBody) throws Exception {
        TripLog saved = new TripLog(getFilesDir());
        if ("/trips".equals(path)) {
            if (!qParam(query, "id").isEmpty()) return saved.detail(qParam(query, "id"));
            return "1".equals(qParam(query, "current")) ? saved.currentOnly() : saved.toJson();
        }
        if ("/trips/log".equals(path)) return saved.log(qParam(query, "id"));
        if ("/trips/delete".equals(path) && "POST".equals(method)) {
            return new JSONObject().put("ok", saved.delete(new JSONObject(reqBody).optString("id")));
        }
        return new JSONObject().put("ok", false).put("error", "OBD is not running. Tap OBD to connect.");
    }

    private final java.util.Map<String, String> labelByVin = new java.util.concurrent.ConcurrentHashMap<>();

    private String vehicleLabelFor(String vin) {
        String known = labelByVin.get(vin);
        if (known != null) return known;
        labelByVin.put(vin, "");          // ask once; the answer arrives for later requests
        new Thread(() -> {
            try {
                JSONObject d = decodeVin(vin);
                String label = (d.optString("year") + " " + d.optString("make") + " " + d.optString("model")).trim();
                if (!label.isEmpty()) labelByVin.put(vin, label);
            } catch (Exception ignored) {}
        }).start();
        return "";
    }

    private JSONObject connectAdapterFromScreen(JSONObject req, String query) throws Exception {
        String addr = req.optString("address", qParam(query, "address")).trim();
        String tr = req.optString("transport", qParam(query, "transport")).trim().toLowerCase(Locale.US);
        String id = addr.isEmpty() ? "" : addr.equals("usb") ? "usb" : (tr.equals("ble") ? "ble:" : "bt:") + addr;
        if (com.pinoutai.app.bridge.ObdBridgeService.isRunning()) {
            JSONObject r = fromBridge("POST", "/adapter", new JSONObject().put("id", id).toString());
            if (!r.optBoolean("ok")) return r;
        } else {
            getSharedPreferences("bridge", MODE_PRIVATE).edit().putString("adapter", id).apply();
            startEngine(this);
        }
        return new JSONObject().put("ok", true).put("address", addr).put("transport", tr.isEmpty() ? "auto" : tr);
    }

    public static boolean startEngine(Context ctx) {
        try {
            Intent i = new Intent(ctx, com.pinoutai.app.bridge.ObdBridgeService.class)
                    .setAction(com.pinoutai.app.bridge.ObdBridgeService.ACTION_START);
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i); else ctx.startService(i);
            return true;
        } catch (Exception e) {
            android.util.Log.w("PinoutCore", "OBD engine start failed: " + e);
            return false;
        }
    }

    public static void stopEngine(Context ctx) {
        try {
            ctx.startService(new Intent(ctx, com.pinoutai.app.bridge.ObdBridgeService.class)
                    .setAction(com.pinoutai.app.bridge.ObdBridgeService.ACTION_STOP));
        } catch (Exception ignored) {}
    }

    @SuppressLint("MissingPermission")
    // --- Bundled PinOut SQLite Queries (28k Brand Signals + 18k DTCs) ---
    private JSONObject searchBrandSignals(String vehicle, String q, String cat, String kind) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray list = new JSONArray();
        if (packDb == null || !packDb.isOpen()) {
            out.put("ok", false); out.put("error", "Pack DB loading"); out.put("signals", list); return out;
        }
        StringBuilder sql = new StringBuilder("SELECT vehicle, name, description, hdr, rax, eax, cmd, formula, unit, extra FROM signals WHERE kind = ?");
        List<String> args = new ArrayList<>();
        String hdrFilter = "";
        if (kind != null && kind.contains("|")) { hdrFilter = kind.substring(kind.indexOf('|') + 1).replaceAll("[^0-9A-Fa-f]", ""); kind = kind.substring(0, kind.indexOf('|')); }
        args.add("can".equalsIgnoreCase(kind) ? "can" : "obd");
        if (!hdrFilter.isEmpty()) { sql.append(" AND UPPER(hdr) = ?"); args.add(hdrFilter.toUpperCase(Locale.US)); }
        if (vehicle != null && !vehicle.trim().isEmpty()) {
            sql.append(" AND LOWER(vehicle) LIKE ?");
            args.add("%" + vehicle.trim().toLowerCase(Locale.US) + "%");
        }
        if (cat != null && !cat.trim().isEmpty()) {
            sql.append(" AND LOWER(description) LIKE ?");
            args.add("%" + cat.trim().toLowerCase(Locale.US) + "%");
        }
        if (q != null && !q.trim().isEmpty()) {
            sql.append(" AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)");
            String pq = "%" + q.trim().toLowerCase(Locale.US) + "%";
            args.add(pq); args.add(pq);
        }
        sql.append(" LIMIT 60");
        try (Cursor c = packDb.rawQuery(sql.toString(), args.toArray(new String[0]))) {
            while (c.moveToNext()) {
                JSONObject row = new JSONObject();
                row.put("vehicle", c.getString(0));
                row.put("name", c.getString(1));
                row.put("category", c.getString(2));
                row.put("hdr", c.getString(3));
                row.put("rax", c.getString(4));
                row.put("eax", c.getString(5));
                row.put("cmd", c.getString(6));
                row.put("formula", c.getString(7));
                row.put("unit", c.getString(8));
                row.put("extra", c.getString(9));
                list.put(row);
            }
        }
        out.put("ok", true); out.put("count", list.length()); out.put("signals", list);
        return out;
    }

    // --- Ford/any-vehicle module map + read-only deep scan (UDS 19 02 and 22 F1xx only) ---
    private JSONObject listModules(String vehicle) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray mods = new JSONArray();
        if (packDb != null && packDb.isOpen()) {
            String v = vehicle == null ? "" : vehicle.trim();
            String sql = "SELECT UPPER(hdr), UPPER(rax), COUNT(*) FROM signals WHERE kind='obd' AND hdr != '' AND rax != '' "
                    + (v.isEmpty() ? "" : "AND vehicle = ? ") + "GROUP BY UPPER(hdr), UPPER(rax) ORDER BY COUNT(*) DESC LIMIT 40";
            try (Cursor c = packDb.rawQuery(sql, v.isEmpty() ? null : new String[]{v})) {
                while (c.moveToNext()) {
                    JSONObject m = new JSONObject();
                    m.put("hdr", c.getString(0)); m.put("rax", c.getString(1)); m.put("signals", c.getInt(2));
                    JSONArray cats = new JSONArray();
                    try (Cursor c2 = packDb.rawQuery("SELECT DISTINCT description FROM signals WHERE kind='obd' AND UPPER(hdr)=? AND UPPER(rax)=? "
                            + (v.isEmpty() ? "" : "AND vehicle = ? ") + "LIMIT 6",
                            v.isEmpty() ? new String[]{c.getString(0), c.getString(1)} : new String[]{c.getString(0), c.getString(1), v})) {
                        while (c2.moveToNext()) cats.put(c2.getString(0));
                    }
                    m.put("categories", cats);
                    mods.put(m);
                }
            }
        }
        out.put("ok", true); out.put("vehicle", vehicle == null ? "" : vehicle); out.put("modules", mods);
        return out;
    }


    // --- Vehicle list + VIN decode (NHTSA vPIC when online, offline structure fallback) ---
    private JSONObject listVehicles() throws Exception {
        JSONObject out = new JSONObject();
        JSONArray list = new JSONArray();
        if (packDb != null && packDb.isOpen()) {
            try (Cursor c = packDb.rawQuery("SELECT DISTINCT vehicle FROM signals WHERE kind='obd' ORDER BY vehicle", null)) {
                while (c.moveToNext()) list.put(c.getString(0));
            }
        }
        out.put("ok", true); out.put("vehicles", list);
        return out;
    }

    private final java.util.concurrent.ConcurrentHashMap<String, JSONObject> vinCache = new java.util.concurrent.ConcurrentHashMap<>();

    private JSONObject decodeVin(String vinIn) throws Exception {
        String vin = vinIn == null ? "" : vinIn.toUpperCase(Locale.US).replaceAll("[^A-HJ-NPR-Z0-9]", "");
        JSONObject out = new JSONObject();
        if (vin.length() != 17) { out.put("ok", false); out.put("error", "Invalid or missing 17-char VIN"); return out; }
        JSONObject cached = vinCache.get(vin);
        if (cached != null) return cached;
        out.put("vin", vin);
        // Offline: model-year code (10th char) and a few common manufacturer prefixes
        String yrCodes = "ABCDEFGHJKLMNPRSTVWXY123456789";
        int yi = yrCodes.indexOf(vin.charAt(9));
        if (yi >= 0) out.put("year_guess", (vin.charAt(6) >= 'A' && vin.charAt(6) <= 'Z' ? 2010 : 1980) + yi);
        String wmi = vin.substring(0, 3);
        String[][] wmis = {{"1FT","Ford"},{"1FA","Ford"},{"1FM","Ford"},{"1FD","Ford"},{"3FA","Ford"},{"1LN","Lincoln"},{"1G1","Chevrolet"},{"1GC","Chevrolet"},{"2G1","Chevrolet"},{"3GN","Chevrolet"},{"1GT","GMC"},{"1GK","GMC"},{"1C4","Chrysler/Jeep"},{"1C6","Ram"},{"1D7","Dodge"},{"2C3","Chrysler"},{"1HG","Honda"},{"2HG","Honda"},{"JHM","Honda"},{"JT","Toyota"},{"4T","Toyota"},{"5TD","Toyota"},{"1N4","Nissan"},{"JN","Nissan"},{"3N1","Nissan"},{"WBA","BMW"},{"WDB","Mercedes-Benz"},{"WVW","Volkswagen"},{"WAU","Audi"},{"KM8","Hyundai"},{"5NP","Hyundai"},{"KNA","Kia"},{"5XY","Kia"}};
        for (String[] w : wmis) if (wmi.startsWith(w[0])) { out.put("make_guess", w[1]); break; }
        try {
            java.net.HttpURLConnection h = (java.net.HttpURLConnection) new java.net.URL("https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/" + vin + "?format=json").openConnection();
            h.setConnectTimeout(5000); h.setReadTimeout(7000);
            h.setRequestProperty("User-Agent", "PinoutAI/3");
            if (h.getResponseCode() == 200) {
                StringBuilder sb = new StringBuilder();
                try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), StandardCharsets.UTF_8))) {
                    String line; while ((line = r.readLine()) != null) sb.append(line);
                }
                JSONObject res = new JSONObject(sb.toString()).getJSONArray("Results").getJSONObject(0);
                if (!res.optString("Make", "").trim().isEmpty()) {
                    out.put("ok", true);
                    out.put("source", "NHTSA vPIC");
                    out.put("year", res.optString("ModelYear", "").trim());
                    out.put("make", res.optString("Make", "").trim());
                    out.put("model", res.optString("Model", "").trim());
                    out.put("trim", res.optString("Trim", "").trim());
                    out.put("engine_l", res.optString("DisplacementL", "").trim());
                    out.put("cylinders", res.optString("EngineCylinders", "").trim());
                    out.put("fuel_type", res.optString("FuelTypePrimary", "").trim());
                    out.put("drive_type", res.optString("DriveType", "").trim());
                    out.put("body_class", res.optString("BodyClass", "").trim());
                    vinCache.put(vin, out);
                    return out;
                }
            } else out.put("lookup_error", "vPIC HTTP " + h.getResponseCode());
        } catch (Exception e) { out.put("lookup_error", String.valueOf(e.getMessage())); }
        out.put("ok", out.has("make_guess"));
        out.put("source", "offline VIN structure only");
        return out;
    }

    private JSONObject lookupDtcDb(String code) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray list = new JSONArray();
        String up = code == null ? "" : code.trim().toUpperCase(Locale.US);
        if (packDb != null && packDb.isOpen() && !up.isEmpty()) {
            try (Cursor c = packDb.rawQuery("SELECT make, description, possible_causes FROM dtcs WHERE UPPER(code)=? LIMIT 10", new String[]{up})) {
                while (c.moveToNext()) {
                    JSONObject row = new JSONObject();
                    row.put("make", c.getString(0));
                    row.put("description", c.getString(1));
                    row.put("causes", c.getString(2));
                    list.put(row);
                }
            }
        }
        out.put("code", up); out.put("entries", list);
        return out;
    }

    private JSONObject searchDtcDb(String q, String prefix, int limit) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray list = new JSONArray();
        if (packDb == null || !packDb.isOpen()) {
            out.put("ok", false); out.put("items", list); return out;
        }
        String qc = q == null ? "" : q.trim();
        String qup = qc.toUpperCase(Locale.US);
        String pref = prefix == null ? "" : prefix.trim().toUpperCase(Locale.US);
        if (pref.length() > 1) pref = pref.substring(0, 1);
        String sql;
        String[] args;
        if (qc.isEmpty()) {
            if (!pref.isEmpty()) {
                sql = "SELECT code, make, description, possible_causes FROM dtcs WHERE code LIKE ? AND make='' ORDER BY (CASE WHEN possible_causes!='' THEN 0 ELSE 1 END), code LIMIT " + limit;
                args = new String[]{pref + "%"};
            } else {
                sql = "SELECT code, make, description, possible_causes FROM dtcs WHERE make='' AND possible_causes!='' ORDER BY code LIMIT " + limit;
                args = new String[0];
            }
        } else {
            String like = "%" + qc + "%";
            if (!pref.isEmpty()) {
                sql = "SELECT code, make, description, possible_causes FROM dtcs WHERE code LIKE ? AND (UPPER(code) LIKE ? OR description LIKE ? OR possible_causes LIKE ?) ORDER BY (CASE WHEN UPPER(code)=? THEN 0 WHEN make='' THEN 1 ELSE 2 END), code LIMIT " + limit;
                args = new String[]{pref + "%", qup + "%", like, like, qup};
            } else {
                sql = "SELECT code, make, description, possible_causes FROM dtcs WHERE (UPPER(code) LIKE ? OR description LIKE ? OR possible_causes LIKE ?) ORDER BY (CASE WHEN UPPER(code)=? THEN 0 WHEN make='' THEN 1 ELSE 2 END), code LIMIT " + limit;
                args = new String[]{qup + "%", like, like, qup};
            }
        }
        try (Cursor c = packDb.rawQuery(sql, args)) {
            while (c.moveToNext()) {
                JSONObject row = new JSONObject();
                String cd = c.getString(0);
                row.put("code", cd);
                row.put("make", c.getString(1));
                row.put("description", c.getString(2));
                row.put("possible_causes", c.getString(3));
                list.put(row);
            }
        }
        out.put("ok", true); out.put("count", list.length()); out.put("items", list);
        return out;
    }






    private volatile boolean screenOn = true;



















    private volatile String lastLines = "";

}
