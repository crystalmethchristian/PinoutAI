package com.pinoutai.app.bridge;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import com.pinoutai.app.UdsParse;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Strictly read-only ELM327 / vLinker MC+ Bluetooth SPP bridge with a 15-minute
 * rolling trend buffer and localhost-only HTTP JSON server on 127.0.0.1:8765.
 */
public class ObdBridgeService extends Service {
    public static final String ACTION_START = "com.pinoutai.app.START";
    public static final String ACTION_STOP = "com.pinoutai.app.STOP";
    /** Lets the app's own pass-through (same process) make changes; never leaves the app. */
    public static final String INTERNAL_HEADER = "x-pinout-internal";
    public static final String internalToken = java.util.UUID.randomUUID().toString();

    private static final String CHANNEL_ID = "pinoutai_obd_channel";
    private static final int NOTIF_ID = 8765;
    private static final int HTTP_PORT = 8765;
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private static final int MAX_SAMPLES = 18000; // ~5 hours of driving at ~1 Hz (~3 MB RAM)

    private static volatile boolean running = false;
    private static volatile boolean btConnected = false;
    private static volatile String adapterName = "";
    private static volatile String vehicleVin = "";
    private static volatile String protocolCode = "";
    private static volatile String protocolName = "";
    private static volatile String lastRaw0100 = "";
    private static volatile long supportedPidMask = 0L;   // 0100 (PIDs 0x01-0x20)
    private static volatile long supportedPidMask21 = 0L; // 0120 (PIDs 0x21-0x40)
    private static volatile long supportedPidMask41 = 0L; // 0140 (PIDs 0x41-0x60)
    private static volatile String lastError = "";
    private static volatile long startedAtMs = 0;

    private volatile TripLog tripLog;
    private volatile long searchingSince = 0;
    private volatile long silentSince = 0;
    private volatile Gps gps;
    private volatile long rpmReadMs = 0;
    private volatile long speedReadMs = 0;
    private static final long FRESH_MS = 10_000L;
    private final Map<String, Long> pidOkMs = new ConcurrentHashMap<>();
    /** Web pages allowed to change things (clear codes, edit trips). Others may only read. */
    /** The page origin of the server this phone was paired with (set by pairing / "connect server"). */
    private List<String> trustedOrigins() {
        String o = getSharedPreferences("pinoutai_prefs", MODE_PRIVATE).getString("server_origin", "");
        String app = "https://app.pinoutai.invalid";          // the screen with no home server
        if (o.isEmpty()) return Arrays.asList(app);
        return Arrays.asList(app, o, o.replaceFirst(":\\d+$", ""));
    }

    private ServerSocket httpServer;
    private Thread httpThread;
    private Thread pollThread;
    private volatile Link link;
    private final Object btLock = new Object();

    private final Deque<Map<String, Double>> samples = new ArrayDeque<>();
    private final Object sampleLock = new Object();
    private volatile Map<String, Double> latest = Collections.emptyMap();
    private volatile long latestTsMs = 0;

    // --- PinOut-Grade Live Speed & Per-PID Polling Engine Config ---
    private volatile int cfgCycleMinMs = 50;             // wall-clock minimum cycle floor (0 = max hardware ceiling)
    private volatile int cfgAdaptiveTiming = 2;          // ATAT0/1/2 (2 = aggressive fast adaptive)
    private volatile boolean cfgFastFrameCount = true;   // append "1" to Mode 01 (e.g. 010C1) for instant 1-frame return
    private volatile boolean fastFrameAutoDisabled = false;
    private volatile String cfgProtocolOverride = "0";   // "0" = Auto, or "1".."9"
    private volatile boolean cfgFocusedMode = false;     // Poll ONLY focusedPids at max speed
    private volatile Set<String> cfgFocusedPids = ConcurrentHashMap.newKeySet();
    private final Map<String, Integer> cfgPidIntervals = new ConcurrentHashMap<>();
    private final Map<String, Boolean> cfgPidEnabled = new ConcurrentHashMap<>();
    private final Map<String, Long> pidLastPolledMs = new ConcurrentHashMap<>();
    private final Map<String, Integer> pidMissCount = new ConcurrentHashMap<>();
    private final Map<String, Long> pidBackoffUntilMs = new ConcurrentHashMap<>();
    private volatile double livePollHz = 0.0;
    private volatile int liveCycleMs = 0;
    private volatile double livePidsPerSec = 0.0;
    private volatile boolean pendingElmReapply = false;
    private volatile boolean pendingProtocolRehunt = false;

    private void initDefaultPidConfig() {
        if (!cfgPidIntervals.isEmpty()) return;
        // Fast tier (150ms)
        String[] fast = {"rpm", "speed_mph", "load_pct", "throttle_pct", "map_kpa", "maf_gps"};
        for (String k : fast) { cfgPidIntervals.put(k, 150); cfgPidEnabled.put(k, true); }
        // Medium tier (1000ms)
        String[] med = {"stft_b1_pct", "ltft_b1_pct", "stft_b2_pct", "ltft_b2_pct", "fuel_rail_psi", "cmd_lambda",
                "o2_b1s1_v", "o2_b2s1_v", "o2_b1s2_v", "o2_b2s2_v"};
        for (String k : med) { cfgPidIntervals.put(k, 1000); cfgPidEnabled.put(k, true); }
        // Slow tier (2500ms)
        String[] slow = {"coolant_f", "voltage_v", "iat_f", "oil_temp_f"};
        for (String k : slow) { cfgPidIntervals.put(k, 2500); cfgPidEnabled.put(k, true); }
        // Inspection tier (10000ms)
        String[] insp = {"mil_on", "baro_kpa", "fuel_level_pct", "dist_since_clear_mi"};
        for (String k : insp) { cfgPidIntervals.put(k, 10000); cfgPidEnabled.put(k, true); }
        // Default focused cockpit set
        cfgFocusedPids.clear();
        for (String k : new String[]{"rpm", "coolant_f", "voltage_v", "load_pct", "speed_mph", "map_kpa"}) {
            cfgFocusedPids.add(k);
        }
    }

    private volatile boolean screenOn = true;

    private void readScreenState() {
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        screenOn = pm == null || pm.isInteractive();
    }

    private boolean shouldPollPid(String key, long now) {
        if (!Boolean.TRUE.equals(cfgPidEnabled.getOrDefault(key, true))) return false;
        if (cfgFocusedMode && !cfgFocusedPids.isEmpty() && !cfgFocusedPids.contains(key)) return false;
        Long bo = pidBackoffUntilMs.get(key);
        if (bo != null && now < bo) return false;
        int interval = Readings.effectiveInterval(Math.max(50, cfgPidIntervals.getOrDefault(key, 500)), screenOn);
        Long last = pidLastPolledMs.get(key);
        return last == null || (now - last) >= interval;
    }

    private String queryFastMode01(String pidHex, int timeoutMs) throws Exception {
        String base = "01" + pidHex;
        if (cfgFastFrameCount && !fastFrameAutoDisabled) {
            String r = sendElmCommand(base + "1", timeoutMs);
            if (r != null && !r.isEmpty() && !r.toUpperCase(Locale.US).contains("?") && !r.toUpperCase(Locale.US).contains("ERROR")) {
                List<Integer> chk = parseMode01Bytes(r, pidHex);
                if (chk != null && !chk.isEmpty()) return r;
            }
            // Fallback once without trailing "1" in case this ECU rejects response-count hint
            String r2 = sendElmCommand(base, timeoutMs);
            List<Integer> chk2 = parseMode01Bytes(r2, pidHex);
            if (chk2 != null && !chk2.isEmpty()) {
                fastFrameAutoDisabled = true;
            }
            return r2;
        }
        return sendElmCommand(base, timeoutMs);
    }

    private void recordPidResult(String key, boolean ok, long now) {
        pidLastPolledMs.put(key, now);
        if (ok) {
            pidOkMs.put(key, System.currentTimeMillis());
            if ("rpm".equals(key)) rpmReadMs = now;
            else if ("speed_mph".equals(key)) speedReadMs = now;
            pidMissCount.put(key, 0);
            pidBackoffUntilMs.remove(key);
        } else {
            int misses = pidMissCount.getOrDefault(key, 0) + 1;
            pidMissCount.put(key, misses);
            if (misses >= 5) {
                pidBackoffUntilMs.put(key, now + 30_000L);
                pidMissCount.put(key, 0);
            }
        }
    }

    public static String getHumanStatus() {
        if (!running) return "Stopped";
        if (btConnected) return "Connected to " + adapterName + " (127.0.0.1:8765)";
        return "Waiting for adapter… " + (lastError.isEmpty() ? "" : "(" + lastError + ")");
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        com.pinoutai.app.CrashLog.install(this);
        com.pinoutai.app.LogCrypt.configureFrom(this);
        TripLog.setProfiles(getSharedPreferences("pinoutai_prefs", MODE_PRIVATE).getString("fuel_profiles", ""));
        String action = intent != null ? intent.getAction() : ACTION_START;
        if (ACTION_STOP.equals(action)) {
            stopAll();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!running) {
            initDefaultPidConfig();
            running = true;
            searchingSince = 0;
            startedAtMs = System.currentTimeMillis();
            try {
                startForegroundNotif("Looking for the OBD adapter…");
            } catch (Exception refused) {          // Bluetooth permission not granted yet
                lastError = "Allow Nearby devices (Bluetooth) for PinoutAI, then try again.";
                running = false;
                stopSelf();
                return START_NOT_STICKY;
            }
            trips();
            startHttpServer();
            startObdPoller();
            startCodeWatcher();
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        stopAll();
        super.onDestroy();
    }

    private void startForegroundNotif(String text) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "PinoutAI OBD", NotificationManager.IMPORTANCE_LOW);
            nm.createNotificationChannel(ch);
        }
        Notification notif = buildNotif(text);
        if (Build.VERSION.SDK_INT >= 29 && Gps.allowed(this)) {
            try {
                startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
                        | ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
                return;
            } catch (SecurityException refused) {
                lastError = "GPS not available to the bridge right now";
            }
        }
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);
        } else {
            startForeground(NOTIF_ID, notif);
        }
    }

    private Notification buildNotif(String text) {
        PendingIntent stop = PendingIntent.getService(this, 1,
                new Intent(this, ObdBridgeService.class).setAction(ACTION_STOP),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(this, CHANNEL_ID)
                .setContentTitle("PinoutAI OBD")
                .setContentText(text)
                .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
                .addAction(new Notification.Action.Builder(null, "Stop", stop).build())
                .setOngoing(true)
                .build();
    }

    private void updateNotif(String text) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification notif = buildNotif(text);
        nm.notify(NOTIF_ID, notif);
    }

    private synchronized TripLog trips() {
        if (tripLog == null) tripLog = new TripLog(getFilesDir());
        return tripLog;
    }

    public static boolean isRunning() {
        return running;
    }

    private void followTrip() {
        if (gps == null) gps = new Gps(this);
        gps.set(running && trips().recording());
        if (gps.at > 0) trips().setFix(gps.lat, gps.lon, gps.at);
    }

    private void stopAll() {
        running = false;
        if (gps != null) gps.set(false);
        TripLog log = tripLog;
        if (log != null) log.finish();
        btConnected = false;
        closeBt();
        if (httpServer != null) {
            try { httpServer.close(); } catch (Exception ignored) {}
            httpServer = null;
        }
        if (pollThread != null) {
            pollThread.interrupt();
            pollThread = null;
        }
        if (httpThread != null) {
            httpThread.interrupt();
            httpThread = null;
        }
    }

    private void closeBt() {
        synchronized (btLock) {
            btConnected = false;
            vehicleVin = "";
            protocolCode = "";
            protocolName = "";
            supportedPidMask = 0L;
            supportedPidMask21 = 0L;
            supportedPidMask41 = 0L;
            if (link != null) {
                link.close();
                link = null;
            }
        }
    }

    private String chosenAdapter() {
        return getSharedPreferences("bridge", MODE_PRIVATE).getString("adapter", "");
    }

    /** "" picks a paired OBD adapter; otherwise "usb", "bt:ADDRESS" or "ble:ADDRESS". */
    private Link openLink() throws Exception {
        String choice = chosenAdapter();
        boolean development = (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (development && choice.startsWith("tcp:")) {
            String[] to = choice.split(":");
            adapterName = "Test adapter";
            return new Link.Tcp(to[1], Integer.parseInt(to[2]));
        }
        if ("usb".equals(choice)) {
            adapterName = "USB adapter";
            return new Link.Usb(this);
        }
        BluetoothAdapter radio = BluetoothAdapter.getDefaultAdapter();
        if (radio == null || !radio.isEnabled()) {
            lastError = "Bluetooth is off";
            return null;
        }
        if (System.currentTimeMillis() < searchingUntil) {
            lastError = "Looking for adapters";
            return null;
        }
        BluetoothDevice dev = choice.isEmpty() ? findObdDevice() : radio.getRemoteDevice(choice.substring(choice.indexOf(':') + 1));
        if (dev == null) return null;
        adapterName = dev.getName() != null ? dev.getName() : dev.getAddress();
        radio.cancelDiscovery();
        return choice.startsWith("ble:") ? new Link.Ble(this, dev) : new Link.Classic(dev);
    }

    /** Set while looking for new adapters: connecting would cancel the search. */
    private volatile long searchingUntil = 0;

    /** Looks for nearby adapters that are not paired yet: classic Bluetooth and Bluetooth LE together. */
    private Map<String, String> searchNearby(BluetoothAdapter radio) throws InterruptedException {
        final Map<String, String> found = new ConcurrentHashMap<>();           // id -> name
        android.content.BroadcastReceiver classic = new android.content.BroadcastReceiver() {
            @Override public void onReceive(android.content.Context c, Intent i) {
                BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                if (d == null || d.getName() == null) return;
                boolean le = d.getType() == BluetoothDevice.DEVICE_TYPE_LE;
                found.put((le ? "ble:" : "bt:") + d.getAddress(), d.getName());
            }
        };
        android.bluetooth.le.ScanCallback lowEnergy = new android.bluetooth.le.ScanCallback() {
            @Override public void onScanResult(int type, android.bluetooth.le.ScanResult r) {
                String name = r.getDevice().getName();
                if (name == null || found.containsKey("bt:" + r.getDevice().getAddress())) return;
                found.put("ble:" + r.getDevice().getAddress(), name);
            }
        };
        searchingUntil = System.currentTimeMillis() + 12_000L;
        android.content.IntentFilter filter = new android.content.IntentFilter(BluetoothDevice.ACTION_FOUND);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(classic, filter, RECEIVER_EXPORTED);
        else registerReceiver(classic, filter);
        android.bluetooth.le.BluetoothLeScanner le = radio.getBluetoothLeScanner();
        try {
            radio.startDiscovery();
            if (le != null) le.startScan(lowEnergy);
            Thread.sleep(10_000);
        } finally {
            if (le != null) le.stopScan(lowEnergy);
            radio.cancelDiscovery();
            unregisterReceiver(classic);
            searchingUntil = 0;
        }
        return found;
    }

    /** Paired adapters, a plugged-in USB one, and (when searching) nearby ones that are not paired yet. */
    private JSONObject listAdapters(boolean scan) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray list = new JSONArray();
        Set<String> seen = new java.util.HashSet<>();
        BluetoothAdapter radio = BluetoothAdapter.getDefaultAdapter();
        boolean allowed = Build.VERSION.SDK_INT < 31
                || (checkSelfPermission(android.Manifest.permission.BLUETOOTH_CONNECT) == android.content.pm.PackageManager.PERMISSION_GRANTED
                && checkSelfPermission(android.Manifest.permission.BLUETOOTH_SCAN) == android.content.pm.PackageManager.PERMISSION_GRANTED);
        boolean on = radio != null && radio.isEnabled();
        out.put("needsPermission", !allowed);
        out.put("bluetooth", on);
        if (allowed && on) {
            for (BluetoothDevice d : radio.getBondedDevices()) {
                boolean le = d.getType() == BluetoothDevice.DEVICE_TYPE_LE;
                seen.add(d.getAddress());
                list.put(new JSONObject().put("id", (le ? "ble:" : "bt:") + d.getAddress()).put("paired", true)
                        .put("name", String.valueOf(d.getName())).put("kind", le ? "Bluetooth LE, paired" : "Bluetooth, paired"));
            }
            if (scan) {
                for (Map.Entry<String, String> e : searchNearby(radio).entrySet()) {
                    String address = e.getKey().substring(e.getKey().indexOf(':') + 1);
                    if (!seen.add(address)) continue;
                    boolean le = e.getKey().startsWith("ble:");
                    list.put(new JSONObject().put("id", e.getKey()).put("name", e.getValue()).put("paired", false)
                            .put("kind", le ? "Bluetooth LE, nearby" : "Nearby, not paired yet"));
                }
            }
        }
        android.hardware.usb.UsbManager usb = (android.hardware.usb.UsbManager) getSystemService(USB_SERVICE);
        if (!com.hoho.android.usbserial.driver.UsbSerialProber.getDefaultProber().findAllDrivers(usb).isEmpty()) {
            list.put(new JSONObject().put("id", "usb").put("name", "USB adapter").put("kind", "USB").put("paired", true));
        }
        out.put("ok", true);
        out.put("selected", chosenAdapter());
        out.put("trigger", getSharedPreferences("bridge", MODE_PRIVATE).getString("trigger", ""));
        out.put("gps", Gps.allowed(this));
        out.put("adapters", list);
        return out;
    }

    /**
     * Uses an adapter from the list. A classic Bluetooth one that is not paired yet is paired first:
     * the phone shows its own pairing question, and the screen asks again (wait=true) until it is done.
     */
    private JSONObject chooseAdapter(JSONObject req) throws Exception {
        String id = req.optString("id");
        JSONObject resp = new JSONObject();
        if (!(id.isEmpty() || "usb".equals(id) || id.matches("(bt|ble):[0-9A-Fa-f:]{17}"))) {
            return resp.put("ok", false).put("error", "Unknown adapter");
        }
        BluetoothAdapter radio = BluetoothAdapter.getDefaultAdapter();
        if (id.startsWith("bt:") && radio != null && radio.isEnabled()) {
            BluetoothDevice dev = radio.getRemoteDevice(id.substring(3));
            int state = dev.getBondState();
            if (state != BluetoothDevice.BOND_BONDED) {
                if (state == BluetoothDevice.BOND_NONE) {
                    if (req.optBoolean("wait")) return resp.put("ok", false).put("error", "Pairing didn't finish. Try again; the code is usually 1234 or 0000.");
                    radio.cancelDiscovery();
                    if (!dev.createBond()) return resp.put("ok", false).put("error", "The phone would not start pairing. Is the adapter powered?");
                }
                return resp.put("ok", true).put("pairing", true);
            }
        }
        getSharedPreferences("bridge", MODE_PRIVATE).edit().putString("adapter", id).apply();
        closeBt();
        return resp.put("ok", true);
    }

    /** Listens to everything on a CAN bus for a few seconds. Only reads. */
    private JSONObject monitorCan(int ms) throws Exception {
        JSONObject out = new JSONObject();
        out.put("ok", false);
        if (!btConnected) {
            out.put("error", "Not connected to the car");
            return out;
        }
        if (isLegacyProtocol() || protocolCode.isEmpty()) {
            out.put("error", "This car doesn't use CAN, so there is nothing to monitor.");
            return out;
        }
        StringBuilder heard = new StringBuilder();
        synchronized (btLock) {
            try {
                sendElmCommand("ATH1", 800);
                sendElmCommand("ATS1", 800);
                sendElmCommand("ATCAF0", 800);
                OutputStream to = link.out();
                InputStream from = link.in();
                to.write("ATMA\r".getBytes(StandardCharsets.US_ASCII));
                to.flush();
                long until = System.currentTimeMillis() + ms;
                while (System.currentTimeMillis() < until && heard.length() < 120_000) {
                    if (from.available() > 0) heard.append((char) from.read());
                    else Thread.sleep(2);
                }
                // Any character ends monitoring; wait for the prompt so later replies stay aligned.
                to.write("\r".getBytes(StandardCharsets.US_ASCII));
                to.flush();
                long quiet = System.currentTimeMillis() + 1500;
                while (System.currentTimeMillis() < quiet) {
                    if (from.available() > 0) {
                        if (from.read() == '>') break;
                    } else Thread.sleep(2);
                }
            } finally {
                sendElmCommand("ATCAF1", 800);
                sendElmCommand("ATS0", 800);
                sendElmCommand("ATH0", 800);
            }
        }
        out.put("ok", true);
        out.put("lines", heard.toString());
        return out;
    }

    private BluetoothDevice findObdDevice() {
        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null || !adapter.isEnabled()) {
            lastError = "Bluetooth disabled";
            return null;
        }
        Set<BluetoothDevice> bonded = adapter.getBondedDevices();
        if (bonded == null) return null;
        BluetoothDevice fallback = null;
        for (BluetoothDevice d : bonded) {
            String n = d.getName();
            if (n == null) continue;
            String low = n.toLowerCase(Locale.US);
            if (low.contains("vlinker")) return d;
            if (low.contains("obd") || low.contains("elm")) fallback = d;
        }
        if (fallback == null) lastError = "No paired vLinker/OBD adapter found";
        return fallback;
    }

    private String sendElmCommand(String cmd, int timeoutMs) throws Exception {
        return sendElmLines(cmd, timeoutMs).replace("\r", " ").replace("\n", " ").trim();
    }

    private String sendElmLines(String cmd, int timeoutMs) throws Exception {
        synchronized (btLock) {
            if (link == null || !link.isOpen()) {
                throw new IllegalStateException("Adapter not connected");
            }
            OutputStream out = link.out();
            InputStream in = link.in();
            // Drain any stale bytes
            while (in.available() > 0) in.read();
            out.write((cmd + "\r").getBytes(StandardCharsets.US_ASCII));
            out.flush();

            StringBuilder sb = new StringBuilder();
            long deadline = System.currentTimeMillis() + timeoutMs;
            while (System.currentTimeMillis() < deadline) {
                if (in.available() > 0) {
                    int b = in.read();
                    if (b < 0) break;
                    char c = (char) b;
                    if (c == '>') break;
                    sb.append(c);
                } else {
                    Thread.sleep(screenOn ? 2 : 10);
                }
            }
            return sb.toString();
        }
    }

    private static String protocolNameForCode(String code) {
        if (code == null) return "Unknown";
        switch (code) {
            case "1": return "SAE J1850 PWM";
            case "2": return "SAE J1850 VPW";
            case "3": return "ISO 9141-2";
            case "4": return "ISO 14230-4 KWP (5-baud)";
            case "5": return "ISO 14230-4 KWP (fast)";
            case "6": return "ISO 15765-4 CAN (11-bit, 500k)";
            case "7": return "ISO 15765-4 CAN (29-bit, 500k)";
            case "8": return "ISO 15765-4 CAN (11-bit, 250k)";
            case "9": return "ISO 15765-4 CAN (29-bit, 250k)";
            case "A": return "SAE J1939 CAN";
            default: return "Protocol " + code;
        }
    }

    private static boolean isPidSupported(int pidNum) {
        if (pidNum >= 1 && pidNum <= 32) {
            long mask = supportedPidMask;
            if (mask == 0L) return true;
            return ((mask >>> (32 - pidNum)) & 1L) != 0L;
        }
        if (pidNum >= 33 && pidNum <= 64) {
            long mask = supportedPidMask21;
            if (mask == 0L) return false;
            return ((mask >>> (64 - pidNum)) & 1L) != 0L;
        }
        if (pidNum >= 65 && pidNum <= 96) {
            long mask = supportedPidMask41;
            if (mask == 0L) return false;
            return ((mask >>> (96 - pidNum)) & 1L) != 0L;
        }
        return false;
    }

    private static long parseMaskBytes(List<Integer> maskBytes) {
        if (maskBytes == null || maskBytes.size() < 4) return 0L;
        return ((long) (maskBytes.get(0) & 0xFF) << 24)
                | ((long) (maskBytes.get(1) & 0xFF) << 16)
                | ((long) (maskBytes.get(2) & 0xFF) << 8)
                | ((long) (maskBytes.get(3) & 0xFF));
    }

    private void applyBaseElmSettings() throws Exception {
        sendElmCommand("ATE0", 1200);
        sendElmCommand("ATL0", 1200);
        sendElmCommand("ATS0", 1200);
        sendElmCommand("ATH0", 1200);
        sendElmCommand("ATST32", 1200); // 200ms snappy timeout (vLinker/ELM327 adaptive timing handles slow ECUs)
        int at = Math.max(0, Math.min(2, cfgAdaptiveTiming));
        sendElmCommand("ATAT" + at, 1200);
    }

    private boolean negotiateProtocol() throws Exception {
        String prevVin = vehicleVin;
        fastFrameAutoDisabled = false;
        String ov = cfgProtocolOverride != null ? cfgProtocolOverride.trim() : "0";
        String[] protos = (!ov.isEmpty() && !"0".equals(ov))
                ? new String[]{ov}
                : new String[]{"0", "6", "7", "8", "9", "3", "4", "5", "1", "2"};
        for (String proto : protos) {
            sendElmCommand("ATSP" + proto, 1500);
            Thread.sleep(100);

            int attempts = ("0".equals(proto) || "3".equals(proto) || "4".equals(proto) || "5".equals(proto)) ? 2 : 1;
            int waitMs = "0".equals(proto) ? 9000 : (("3".equals(proto) || "4".equals(proto) || "5".equals(proto)) ? 6500 : 3500);
            for (int a = 0; a < attempts; a++) {
                String r = sendElmCommand("0100", waitMs);
                lastRaw0100 = "P" + proto + ": " + r;
                List<Integer> maskBytes = parseMode01Bytes(r, "00");
                if (maskBytes != null && maskBytes.size() >= 4) {
                    supportedPidMask = parseMaskBytes(maskBytes);
                    supportedPidMask21 = 0L;
                    supportedPidMask41 = 0L;
                    // Query extended Mode 01 PID masks (0120, 0140) when supported (2010+ BMW/Ford/GM/VAG/etc.)
                    if ((supportedPidMask & 1L) != 0L) {
                        try {
                            supportedPidMask21 = parseMaskBytes(parseMode01Bytes(sendElmCommand("0120", 2000), "20"));
                            if ((supportedPidMask21 & 1L) != 0L) {
                                supportedPidMask41 = parseMaskBytes(parseMode01Bytes(sendElmCommand("0140", 2000), "40"));
                            }
                        } catch (Exception ignored) {}
                    }
                    String dpn = sendElmCommand("ATDPN", 1200).trim().toUpperCase(Locale.US);
                    if (dpn.startsWith("A") && dpn.length() >= 2) dpn = dpn.substring(1, 2);
                    else if (!dpn.isEmpty()) dpn = dpn.substring(0, 1);
                    protocolCode = dpn.isEmpty() ? proto : dpn;
                    protocolName = protocolNameForCode(protocolCode);
                    // Read VIN (Mode 09 PID 02) only after protocol is locked; non-fatal if unsupported
                    String newVin = "";
                    try {
                        newVin = parseVinResponse(sendElmCommand("0902", 4000));
                    } catch (Exception ignored) {}
                    if (!newVin.isEmpty()) {
                        // Hot-swap detection: if plugged into a different vehicle, clear old drive log!
                        if (!prevVin.isEmpty() && !prevVin.equals(newVin)) {
                            synchronized (sampleLock) { samples.clear(); }
                            latest = Collections.emptyMap();
                        }
                        vehicleVin = newVin;
                    }
                    updateNotif("Connected (" + protocolName + ")" + (vehicleVin.isEmpty() ? "" : " · " + vehicleVin));
                    return true;
                }
                if (a + 1 < attempts) Thread.sleep(800);
            }
        }
        protocolCode = "";
        protocolName = "No ECU response";
        supportedPidMask = 0L;
        supportedPidMask21 = 0L;
        supportedPidMask41 = 0L;
        return false;
    }

    private boolean connectAndInit() {
        try {
            Link opened = openLink();
            if (opened == null) return false;
            synchronized (btLock) {
                link = opened;
                btConnected = true;
            }
            lastError = "";
            sendElmCommand("ATZ", 3000);
            Thread.sleep(300);
            applyBaseElmSettings();
            negotiateProtocol();
            return true;
        } catch (Exception e) {
            lastError = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            closeBt();
            updateNotif("Retrying adapter…");
            return false;
        }
    }

    private static String parseVinResponse(String resp) {
        if (resp == null || resp.toUpperCase(Locale.US).contains("NO DATA")) return "";
        // Strip ISO-TP frame headers like "014" and "0:", "1:", "2:" while keeping hex payload
        String[] tokens = resp.trim().split("\\s+");
        StringBuilder hex = new StringBuilder();
        for (String tok : tokens) {
            String t = tok.trim();
            if (t.matches("[0-9A-Fa-f]{3}")) continue; // ISO-TP total length e.g. 014
            int colon = t.indexOf(':');
            if (colon >= 0) t = t.substring(colon + 1);
            String clean = t.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
            // Strip legacy multi-frame header 49020X
            if (clean.startsWith("4902") && clean.length() >= 6) {
                clean = clean.substring(6);
            }
            hex.append(clean);
        }
        String h = hex.toString();
        StringBuilder ascii = new StringBuilder();
        for (int i = 0; i + 1 < h.length(); i += 2) {
            int val = Integer.parseInt(h.substring(i, i + 2), 16);
            if ((val >= '0' && val <= '9') || (val >= 'A' && val <= 'Z')) {
                ascii.append((char) val);
            }
        }
        String s = ascii.toString();
        // Extract 17-char valid VIN (no I, O, Q)
        for (int i = 0; i + 17 <= s.length(); i++) {
            String cand = s.substring(i, i + 17);
            if (cand.matches("[A-HJ-NPR-Z0-9]{17}")) return cand;
        }
        return "";
    }

    private static List<Integer> parseMode01Bytes(String resp, String expectedPidHex) {
        if (resp == null) return null;
        String clean = resp.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        String prefix = "41" + expectedPidHex.toUpperCase(Locale.US);
        int idx = clean.indexOf(prefix);
        if (idx < 0) return null;
        String tail = clean.substring(idx + prefix.length());
        List<Integer> bytes = new ArrayList<>();
        for (int i = 0; i + 1 < tail.length() && bytes.size() < 4; i += 2) {
            bytes.add(Integer.parseInt(tail.substring(i, i + 2), 16));
        }
        return bytes;
    }

    private void startObdPoller() {
        pollThread = new Thread(() -> {
            int emptyPidCycles = 0;
            int cycleCount = 0;
            Double cachedBaroKpa = null;
            Double cachedFuelLevel = null;
            Double cachedDistClearMi = null;
            Double cachedMilOn = null;
            Double cachedDtcCount = null;
            while (running) {
                readScreenState();
                trips().expire(System.currentTimeMillis());
                followTrip();
                if (!btConnected) {
                    // Searching costs battery and disturbs Bluetooth music: slow down, then stop.
                    if (searchingSince == 0) searchingSince = System.currentTimeMillis();
                    if (!connectAndInit()) {
                        long waited = System.currentTimeMillis() - searchingSince;
                        if (waited > 3 * 60_000L) {
                            lastError = "No adapter for 3 minutes; OBD switched off";
                            stopAll();
                            stopSelf();
                            break;
                        }
                        try { Thread.sleep(waited > 120_000L ? 30_000L : waited > 30_000L ? 10_000L : 3_000L); } catch (InterruptedException e) { break; }
                        continue;
                    }
                    searchingSince = 0;
                    silentSince = 0;
                    emptyPidCycles = 0;
                    cycleCount = 0;
                    cachedBaroKpa = null;
                    cachedFuelLevel = null;
                    cachedDistClearMi = null;
                    cachedMilOn = null;
                    cachedDtcCount = null;
                }
                try {
                    long cycleStart = System.currentTimeMillis();
                    if (pendingElmReapply) {
                        pendingElmReapply = false;
                        try {
                            int at = Math.max(0, Math.min(2, cfgAdaptiveTiming));
                            sendElmCommand("ATAT" + at, 800);
                        } catch (Exception ignored) {}
                    }
                    if (pendingProtocolRehunt) {
                        pendingProtocolRehunt = false;
                        protocolCode = "";
                        negotiateProtocol();
                    }

                    // Carry forward freshest values from previous cycle so slow PIDs remain populated
                    Map<String, Double> snap = new LinkedHashMap<>(latest);
                    snap.put("ts", (double) cycleStart);
                    int polledThisCycle = 0;

                    // If no ECU protocol is locked yet (e.g. ignition was OFF when bridge started), re-hunt every few cycles
                    if (protocolCode.isEmpty()) {
                        String vResp0 = sendElmCommand("ATRV", 1200);
                        String vNum0 = vResp0.replaceAll("[^0-9.]", "");
                        if (!vNum0.isEmpty()) {
                            try { snap.put("voltage_v", Double.parseDouble(vNum0)); } catch (Exception ignored) {}
                        }
                        if (emptyPidCycles % 3 == 0) {
                            negotiateProtocol();
                        }
                        if (protocolCode.isEmpty()) {
                            // The adapter has power with the key off. Don't hunt for the computer forever.
                            if (silentSince == 0) silentSince = System.currentTimeMillis();
                            if (System.currentTimeMillis() - silentSince > 10 * 60_000L) {
                                lastError = "The car's computer was silent for 10 minutes; OBD switched off";
                                stopAll();
                                stopSelf();
                                break;
                            }
                            emptyPidCycles++;
                            // No computer answering: only the adapter's voltage is real.
                            Double volts = snap.get("voltage_v");
                            snap.clear();
                            snap.put("ts", (double) cycleStart);
                            if (volts != null) snap.put("voltage_v", volts);
                            latest = snap;
                            latestTsMs = System.currentTimeMillis();
                            synchronized (sampleLock) {
                                samples.addLast(snap);
                                while (samples.size() > MAX_SAMPLES) samples.removeFirst();
                            }
                            Thread.sleep(1500);
                            continue;
                        }
                    }

                    int pidTimeout = ("3".equals(protocolCode) || "4".equals(protocolCode) || "5".equals(protocolCode)) ? 1800 : 1000;
                    int gotMode01 = 0;
                    List<Integer> b;
                    long now = System.currentTimeMillis();

                    // Battery voltage (slow tier by default — saves 50-100ms per cycle!)
                    if (shouldPollPid("voltage_v", now)) {
                        String vResp = sendElmCommand("ATRV", 1000);
                        String vNum = vResp.replaceAll("[^0-9.]", "");
                        boolean ok = false;
                        if (!vNum.isEmpty()) {
                            try { snap.put("voltage_v", Double.parseDouble(vNum)); ok = true; } catch (Exception ignored) {}
                        }
                        recordPidResult("voltage_v", ok, now);
                        polledThisCycle++;
                    }

                    // RPM (010C): ((A*256)+B)/4
                    if (isPidSupported(0x0C) && shouldPollPid("rpm", now)) {
                        b = parseMode01Bytes(queryFastMode01("0C", pidTimeout), "0C");
                        boolean ok = (b != null && b.size() >= 2);
                        if (ok) { snap.put("rpm", Math.round(((b.get(0) * 256.0 + b.get(1)) / 4.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("rpm", ok, now);
                        polledThisCycle++;
                    }

                    // Speed (010D): A km/h
                    if (isPidSupported(0x0D) && shouldPollPid("speed_mph", now)) {
                        b = parseMode01Bytes(queryFastMode01("0D", pidTimeout), "0D");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) {
                            double kmh = b.get(0);
                            snap.put("speed_kmh", kmh);
                            snap.put("speed_mph", Math.round((kmh * 0.621371) * 10.0) / 10.0);
                            gotMode01++;
                        }
                        recordPidResult("speed_mph", ok, now);
                        polledThisCycle++;
                    }

                    // Engine Load (0104): A * 100 / 255
                    if (isPidSupported(0x04) && shouldPollPid("load_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("04", pidTimeout), "04");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("load_pct", Math.round((b.get(0) * 100.0 / 255.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("load_pct", ok, now);
                        polledThisCycle++;
                    }

                    // Throttle (0111): A * 100 / 255
                    if (isPidSupported(0x11) && shouldPollPid("throttle_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("11", pidTimeout), "11");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("throttle_pct", Math.round((b.get(0) * 100.0 / 255.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("throttle_pct", ok, now);
                        polledThisCycle++;
                    }

                    // MAP (010B): A kPa
                    if (isPidSupported(0x0B) && shouldPollPid("map_kpa", now)) {
                        b = parseMode01Bytes(queryFastMode01("0B", pidTimeout), "0B");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("map_kpa", (double) b.get(0)); gotMode01++; }
                        recordPidResult("map_kpa", ok, now);
                        polledThisCycle++;
                    }

                    // MAF (0110)
                    if (isPidSupported(0x10) && shouldPollPid("maf_gps", now)) {
                        b = parseMode01Bytes(queryFastMode01("10", pidTimeout), "10");
                        boolean ok = (b != null && b.size() >= 2);
                        if (ok) {
                            double maf = (b.get(0) * 256.0 + b.get(1)) / 100.0;
                            snap.put("maf_gps", Math.round(maf * 100.0) / 100.0);
                            double gph = maf * 0.08746;
                            snap.put("fuel_gph", Math.round(gph * 100.0) / 100.0);
                            Double mph = snap.get("speed_mph");
                            if (mph != null && mph > 3.0 && gph > 0.05) {
                                double mpg = mph / gph;
                                if (mpg > 1.0 && mpg < 99.0) snap.put("est_mpg", Math.round(mpg * 10.0) / 10.0);
                            }
                            gotMode01++;
                        }
                        recordPidResult("maf_gps", ok, now);
                        polledThisCycle++;
                    }

                    // Coolant temp (0105) — slow tier (2.5s default)
                    if (isPidSupported(0x05) && shouldPollPid("coolant_f", now)) {
                        b = parseMode01Bytes(queryFastMode01("05", pidTimeout), "05");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) {
                            double c = b.get(0) - 40.0;
                            snap.put("coolant_c", c);
                            snap.put("coolant_f", Math.round((c * 9.0 / 5.0 + 32.0) * 10.0) / 10.0);
                            gotMode01++;
                        }
                        recordPidResult("coolant_f", ok, now);
                        polledThisCycle++;
                    }

                    // Intake Air Temp (010F)
                    if (isPidSupported(0x0F) && shouldPollPid("iat_f", now)) {
                        b = parseMode01Bytes(queryFastMode01("0F", pidTimeout), "0F");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) {
                            double c = b.get(0) - 40.0;
                            snap.put("iat_f", Math.round((c * 9.0 / 5.0 + 32.0) * 10.0) / 10.0);
                            gotMode01++;
                        }
                        recordPidResult("iat_f", ok, now);
                        polledThisCycle++;
                    }

                    // Fuel trims (medium tier 1s default)
                    if (isPidSupported(0x06) && shouldPollPid("stft_b1_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("06", pidTimeout), "06");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("stft_b1_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("stft_b1_pct", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x07) && shouldPollPid("ltft_b1_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("07", pidTimeout), "07");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("ltft_b1_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("ltft_b1_pct", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x08) && shouldPollPid("stft_b2_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("08", pidTimeout), "08");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("stft_b2_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("stft_b2_pct", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x09) && shouldPollPid("ltft_b2_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("09", pidTimeout), "09");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("ltft_b2_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0); gotMode01++; }
                        recordPidResult("ltft_b2_pct", ok, now);
                        polledThisCycle++;
                    }

                    // Oil Temp (015C)
                    if (isPidSupported(0x5C) && shouldPollPid("oil_temp_f", now)) {
                        b = parseMode01Bytes(queryFastMode01("5C", pidTimeout), "5C");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) {
                            double c = b.get(0) - 40.0;
                            snap.put("oil_temp_c", c);
                            snap.put("oil_temp_f", Math.round((c * 9.0 / 5.0 + 32.0) * 10.0) / 10.0);
                            gotMode01++;
                        }
                        recordPidResult("oil_temp_f", ok, now);
                        polledThisCycle++;
                    }

                    // Fuel Rail Pressure (0123)
                    if (isPidSupported(0x23) && shouldPollPid("fuel_rail_psi", now)) {
                        b = parseMode01Bytes(queryFastMode01("23", pidTimeout), "23");
                        boolean ok = (b != null && b.size() >= 2);
                        if (ok) {
                            double kpa = (b.get(0) * 256.0 + b.get(1)) * 10.0;
                            snap.put("fuel_rail_kpa", kpa);
                            snap.put("fuel_rail_psi", Math.round(kpa * 0.145038 * 10.0) / 10.0);
                            gotMode01++;
                        }
                        recordPidResult("fuel_rail_psi", ok, now);
                        polledThisCycle++;
                    }

                    // Commanded Lambda (0144)
                    if (isPidSupported(0x44) && shouldPollPid("cmd_lambda", now)) {
                        b = parseMode01Bytes(queryFastMode01("44", pidTimeout), "44");
                        boolean ok = (b != null && b.size() >= 2);
                        if (ok) {
                            double lam = ((b.get(0) * 256.0 + b.get(1)) * 2.0) / 65536.0;
                            snap.put("cmd_lambda", Math.round(lam * 1000.0) / 1000.0);
                            gotMode01++;
                        }
                        recordPidResult("cmd_lambda", ok, now);
                        polledThisCycle++;
                    }

                    // O2 sensor voltages (0114-0117): byte A * 0.005 V, per SAE J1979.
                    // B1S1/B2S1 are the front (pre-cat) sensors, B1S2/B2S2 the rear (post-cat).
                    if (isPidSupported(0x14) && shouldPollPid("o2_b1s1_v", now)) {
                        b = parseMode01Bytes(queryFastMode01("14", pidTimeout), "14");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("o2_b1s1_v", Math.round(b.get(0) * 0.005 * 1000.0) / 1000.0); gotMode01++; }
                        recordPidResult("o2_b1s1_v", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x15) && shouldPollPid("o2_b2s1_v", now)) {
                        b = parseMode01Bytes(queryFastMode01("15", pidTimeout), "15");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("o2_b2s1_v", Math.round(b.get(0) * 0.005 * 1000.0) / 1000.0); gotMode01++; }
                        recordPidResult("o2_b2s1_v", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x16) && shouldPollPid("o2_b1s2_v", now)) {
                        b = parseMode01Bytes(queryFastMode01("16", pidTimeout), "16");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("o2_b1s2_v", Math.round(b.get(0) * 0.005 * 1000.0) / 1000.0); gotMode01++; }
                        recordPidResult("o2_b1s2_v", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x17) && shouldPollPid("o2_b2s2_v", now)) {
                        b = parseMode01Bytes(queryFastMode01("17", pidTimeout), "17");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { snap.put("o2_b2s2_v", Math.round(b.get(0) * 0.005 * 1000.0) / 1000.0); gotMode01++; }
                        recordPidResult("o2_b2s2_v", ok, now);
                        polledThisCycle++;
                    }

                    // Inspection tier (10s default)
                    if (isPidSupported(0x01) && shouldPollPid("mil_on", now)) {
                        b = parseMode01Bytes(queryFastMode01("01", pidTimeout), "01");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) {
                            int a0 = b.get(0);
                            cachedMilOn = ((a0 & 0x80) != 0) ? 1.0 : 0.0;
                            cachedDtcCount = (double) (a0 & 0x7F);
                            gotMode01++;
                        }
                        recordPidResult("mil_on", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x33) && shouldPollPid("baro_kpa", now)) {
                        b = parseMode01Bytes(queryFastMode01("33", pidTimeout), "33");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { cachedBaroKpa = (double) b.get(0); gotMode01++; }
                        recordPidResult("baro_kpa", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x2F) && shouldPollPid("fuel_level_pct", now)) {
                        b = parseMode01Bytes(queryFastMode01("2F", pidTimeout), "2F");
                        boolean ok = (b != null && b.size() >= 1);
                        if (ok) { cachedFuelLevel = Math.round((b.get(0) * 100.0 / 255.0) * 10.0) / 10.0; gotMode01++; }
                        recordPidResult("fuel_level_pct", ok, now);
                        polledThisCycle++;
                    }
                    if (isPidSupported(0x31) && shouldPollPid("dist_since_clear_mi", now)) {
                        b = parseMode01Bytes(queryFastMode01("31", pidTimeout), "31");
                        boolean ok = (b != null && b.size() >= 2);
                        if (ok) {
                            double km = b.get(0) * 256.0 + b.get(1);
                            cachedDistClearMi = Math.round(km * 0.621371 * 10.0) / 10.0;
                            gotMode01++;
                        }
                        recordPidResult("dist_since_clear_mi", ok, now);
                        polledThisCycle++;
                    }

                    if (cachedMilOn != null) snap.put("mil_on", cachedMilOn);
                    if (cachedDtcCount != null) snap.put("dtc_count", cachedDtcCount);
                    if (cachedFuelLevel != null) snap.put("fuel_level_pct", cachedFuelLevel);
                    if (cachedDistClearMi != null) snap.put("dist_since_clear_mi", cachedDistClearMi);
                    if (cachedBaroKpa != null) {
                        snap.put("baro_kpa", cachedBaroKpa);
                        Double mapVal = snap.get("map_kpa");
                        if (mapVal != null) {
                            double boostPsi = (mapVal - cachedBaroKpa) * 0.145038;
                            snap.put("boost_psi", Math.round(boostPsi * 10.0) / 10.0);
                        }
                    }
                    cycleCount++;

                    if (polledThisCycle > 0) {
                        if (gotMode01 == 0) {
                            emptyPidCycles++;
                            if (emptyPidCycles >= 6) {
                                protocolCode = "";
                                vehicleVin = "";
                                emptyPidCycles = 0;
                            }
                        } else {
                            emptyPidCycles = 0;
                            silentSince = 0;
                        }
                        long elapsed = Math.max(1L, System.currentTimeMillis() - cycleStart);
                        liveCycleMs = (int) elapsed;
                        livePollHz = Math.round((1000.0 / Math.max(elapsed, Math.max(1, cfgCycleMinMs))) * 10.0) / 10.0;
                        livePidsPerSec = Math.round((polledThisCycle * 1000.0 / elapsed) * 10.0) / 10.0;
                        Map<String, Integer> asked = new LinkedHashMap<>();
                        for (Map.Entry<String, Integer> e : cfgPidIntervals.entrySet())
                            asked.put(e.getKey(), Readings.effectiveInterval(e.getValue(), screenOn));
                        Readings.dropStale(snap, pidOkMs, asked, System.currentTimeMillis());
                        latest = snap;
                        long nowDone = System.currentTimeMillis();
                        boolean logPoint = (nowDone - latestTsMs >= 450L) || samples.isEmpty();
                        latestTsMs = nowDone;
                        if (running) trips().sample(nowDone, snap, vehicleVin,
                                nowDone - rpmReadMs <= FRESH_MS, nowDone - speedReadMs <= FRESH_MS, speedReadMs);
                        if (logPoint) {
                            synchronized (sampleLock) {
                                samples.addLast(snap);
                                while (samples.size() > MAX_SAMPLES) samples.removeFirst();
                            }
                        }
                    }

                    long elapsedAll = System.currentTimeMillis() - cycleStart;
                    long floorMs = screenOn ? cfgCycleMinMs : Math.max(cfgCycleMinMs, 250);
                    long sleepMs = Math.max(polledThisCycle == 0 ? 40L : 0L, floorMs - elapsedAll);
                    if (sleepMs > 0) Thread.sleep(sleepMs);
                } catch (InterruptedException e) {
                    break;
                } catch (Exception e) {
                    lastError = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                    closeBt();
                    try { Thread.sleep(2000); } catch (InterruptedException ie) { break; }
                }
            }
        }, "ObdPoller");
        pollThread.start();
    }

    private boolean isLegacyProtocol() {
        return "1".equals(protocolCode) || "2".equals(protocolCode) || "3".equals(protocolCode)
                || "4".equals(protocolCode) || "5".equals(protocolCode);
    }

    private JSONObject readAllDtcs() throws Exception {
        JSONObject obj = new JSONObject();
        if (!btConnected) {
            obj.put("connected", false);
            obj.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError);
            return obj;
        }
        boolean can = !isLegacyProtocol();
        Readings.Codes stored = Readings.decodeDtcs(sendElmLines("03", 2500), "43", can);
        if (!stored.answered && parseMode01Bytes(sendElmCommand("0101", 2500), "01") == null) {
            // Silence is not the same as "no codes".
            obj.put("connected", false);
            obj.put("error", "The car's computer did not answer. Turn the key to ON and try again.");
            return obj;
        }
        Readings.Codes waiting = Readings.decodeDtcs(sendElmLines("07", 2500), "47", can);
        // Mode 0A (permanent DTCs) only exists on CAN (2008+); skip on legacy J1850/K-Line to save 2.5s timeout
        Readings.Codes kept = can ? Readings.decodeDtcs(sendElmLines("0A", 2200), "4A", true) : new Readings.Codes();
        List<String> active = stored.codes;
        List<String> pending = waiting.codes;
        List<String> permanent = kept.codes;
        obj.put("connected", true);
        obj.put("adapter", adapterName);
        obj.put("active", new JSONArray(active));
        obj.put("pending", new JSONArray(pending));
        obj.put("permanent", new JSONArray(permanent));
        return obj;
    }

    private JSONObject readReadiness() throws Exception {
        JSONObject obj = new JSONObject();
        if (!btConnected) {
            obj.put("connected", false);
            obj.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError);
            return obj;
        }
        List<Integer> b = parseMode01Bytes(sendElmCommand("0101", 2200), "01");
        if (b == null || b.size() < 4) {
            obj.put("connected", true);
            obj.put("supported", false);
            obj.put("error", "Mode 01 01 readiness unavailable");
            return obj;
        }
        int a = b.get(0), bv = b.get(1), c = b.get(2), d = b.get(3);
        boolean milOn = (a & 0x80) != 0;
        int dtcCount = a & 0x7F;
        boolean diesel = (bv & 0x08) != 0;
        JSONArray ready = new JSONArray();
        JSONArray incomplete = new JSONArray();
        String[] contNames = {"Misfire", "Fuel System", "Components"};
        for (int i = 0; i < 3; i++) {
            boolean avail = (bv & (1 << i)) != 0;
            boolean inc = (bv & (1 << (i + 4))) != 0;
            if (avail) {
                if (inc) incomplete.put(contNames[i]); else ready.put(contNames[i]);
            }
        }
        String[] nonContNames = diesel
                ? new String[]{"NMHC Catalyst", "NOx/SCR Monitor", "", "Boost Pressure", "", "Exhaust Gas Sensor", "PM Filter", "EGR/VVT"}
                : new String[]{"Catalyst", "Heated Catalyst", "EVAP System", "Secondary Air", "A/C Refrigerant", "O2 Sensor", "O2 Heater", "EGR/VVT"};
        for (int i = 0; i < 8; i++) {
            if (nonContNames[i].isEmpty()) continue;
            boolean avail = (c & (1 << i)) != 0;
            boolean inc = (d & (1 << i)) != 0;
            if (avail) {
                if (inc) incomplete.put(nonContNames[i]); else ready.put(nonContNames[i]);
            }
        }
        obj.put("connected", true);
        obj.put("supported", true);
        obj.put("mil_on", milOn);
        obj.put("dtc_count", dtcCount);
        obj.put("ignition", diesel ? "compression" : "spark");
        obj.put("ready", ready);
        obj.put("incomplete", incomplete);
        obj.put("ready_count", ready.length());
        obj.put("incomplete_count", incomplete.length());
        return obj;
    }

    private List<Integer> parseMode02Bytes(String raw, String pidHex) {
        if (raw == null || raw.isEmpty()) return null;
        String upper = raw.toUpperCase(Locale.US);
        if (upper.contains("NO DATA") || upper.contains("UNABLE") || upper.contains("ERROR") || upper.contains("7F02")) return null;
        String clean = upper.replaceAll("[^0-9A-F]", "");
        String target = "42" + pidHex.toUpperCase(Locale.US) + "00";
        int idx = clean.indexOf(target);
        if (idx < 0) return null;
        String tail = clean.substring(idx + target.length());
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i + 1 < tail.length(); i += 2) {
            out.add(Integer.parseInt(tail.substring(i, i + 2), 16));
        }
        return out;
    }

    private JSONObject readFreezeFrame() throws Exception {
        JSONObject obj = new JSONObject();
        if (!btConnected) {
            obj.put("connected", false);
            obj.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError);
            return obj;
        }
        obj.put("connected", true);
        obj.put("adapter", adapterName);
        int t = isLegacyProtocol() ? 1800 : 1200;
        JSONObject frame = new JSONObject();
        List<Integer> b;

        b = parseMode02Bytes(sendElmCommand("020200", t), "02");
        if (b != null && b.size() >= 2) {
            int b0 = b.get(0), b1 = b.get(1);
            if (b0 != 0 || b1 != 0) {
                char[] pmap = {'P', 'C', 'B', 'U'};
                String code = "" + pmap[(b0 >> 6) & 0x3] + ((b0 >> 4) & 0x3)
                        + String.format(Locale.US, "%X%02X", b0 & 0x0F, b1);
                obj.put("freeze_dtc", code);
            }
        }
        b = parseMode02Bytes(sendElmCommand("020500", t), "05");
        if (b != null && b.size() >= 1) {
            double c = b.get(0) - 40.0;
            frame.put("coolant_c", c);
            frame.put("coolant_f", Math.round((c * 9.0 / 5.0 + 32.0) * 10.0) / 10.0);
        }
        b = parseMode02Bytes(sendElmCommand("020C00", t), "0C");
        if (b != null && b.size() >= 2) frame.put("rpm", Math.round(((b.get(0) * 256.0 + b.get(1)) / 4.0) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("020D00", t), "0D");
        if (b != null && b.size() >= 1) frame.put("speed_mph", Math.round((b.get(0) * 0.621371) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("020400", t), "04");
        if (b != null && b.size() >= 1) frame.put("load_pct", Math.round((b.get(0) * 100.0 / 255.0) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("020600", t), "06");
        if (b != null && b.size() >= 1) frame.put("stft_b1_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("020700", t), "07");
        if (b != null && b.size() >= 1) frame.put("ltft_b1_pct", Math.round(((b.get(0) - 128.0) * 100.0 / 128.0) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("020B00", t), "0B");
        if (b != null && b.size() >= 1) frame.put("map_kpa", (double) b.get(0));
        b = parseMode02Bytes(sendElmCommand("020F00", t), "0F");
        if (b != null && b.size() >= 1) frame.put("iat_f", Math.round(((b.get(0) - 40.0) * 9.0 / 5.0 + 32.0) * 10.0) / 10.0);
        b = parseMode02Bytes(sendElmCommand("021000", t), "10");
        if (b != null && b.size() >= 2) frame.put("maf_gps", Math.round(((b.get(0) * 256.0 + b.get(1)) / 100.0) * 100.0) / 100.0);
        b = parseMode02Bytes(sendElmCommand("021100", t), "11");
        if (b != null && b.size() >= 1) frame.put("throttle_pct", Math.round((b.get(0) * 100.0 / 255.0) * 10.0) / 10.0);

        obj.put("has_data", frame.length() > 0 || obj.has("freeze_dtc"));
        obj.put("frame", frame);
        return obj;
    }

    private JSONObject summarizeWindow(List<Map<String, Double>> window) throws Exception {
        String[] keys = {"coolant_f", "rpm", "speed_mph", "load_pct", "throttle_pct", "stft_b1_pct", "ltft_b1_pct", "voltage_v", "fuel_gph", "est_mpg"};
        JSONObject stats = new JSONObject();
        for (String k : keys) {
            double min = Double.MAX_VALUE, max = -Double.MAX_VALUE, sum = 0;
            int cnt = 0;
            for (Map<String, Double> s : window) {
                Double v = s.get(k);
                if (v == null) continue;
                if (v < min) min = v;
                if (v > max) max = v;
                sum += v;
                cnt++;
            }
            if (cnt > 0) {
                JSONObject st = new JSONObject();
                st.put("min", Math.round(min * 10.0) / 10.0);
                st.put("max", Math.round(max * 10.0) / 10.0);
                st.put("avg", Math.round((sum / cnt) * 100.0) / 100.0);
                stats.put(k, st);
            }
        }
        // Integrate estimated miles and gallons across sample intervals
        double totalMiles = 0, totalGal = 0;
        for (int i = 1; i < window.size(); i++) {
            Double t0 = window.get(i - 1).get("ts");
            Double t1 = window.get(i).get("ts");
            if (t0 == null || t1 == null) continue;
            double dtHr = (t1 - t0) / 3_600_000.0;
            if (dtHr <= 0 || dtHr > 15.0 / 3600.0) continue; // a gap is not driving
            Double mph = window.get(i).get("speed_mph");
            Double gph = window.get(i).get("fuel_gph");
            if (mph != null) totalMiles += mph * dtHr;
            if (gph != null) totalGal += gph * dtHr;
        }
        stats.put("est_miles", Math.round(totalMiles * 100.0) / 100.0);
        stats.put("est_gallons", Math.round(totalGal * 1000.0) / 1000.0);
        if (totalGal > 0.002 && totalMiles > 0.05) {
            stats.put("overall_mpg", Math.round((totalMiles / totalGal) * 10.0) / 10.0);
        }
        return stats;
    }

    private JSONObject buildSeries(int minutes, int maxPoints) throws Exception {
        long now = System.currentTimeMillis();
        long fromMs = minutes > 0 ? (now - (minutes * 60_000L)) : 0L;
        List<Map<String, Double>> window = new ArrayList<>();
        synchronized (sampleLock) {
            for (Map<String, Double> s : samples) {
                Double ts = s.get("ts");
                if (ts != null && ts >= fromMs) window.add(s);
            }
        }
        JSONObject obj = new JSONObject();
        obj.put("connected", btConnected);
        obj.put("adapter", adapterName);
        obj.put("vin", vehicleVin);
        obj.put("protocol", protocolName);
        obj.put("total_samples", window.size());

        JSONArray pts = new JSONArray();
        int n = window.size();
        int cap = Math.max(10, Math.min(3000, maxPoints));
        if (n > 0) {
            double step = n <= cap ? 1.0 : ((double) (n - 1) / (double) (cap - 1));
            int count = Math.min(n, cap);
            String[] keys = {
                "ts", "coolant_f", "oil_temp_f", "rpm", "speed_mph", "voltage_v",
                "load_pct", "throttle_pct", "map_kpa", "boost_psi", "iat_f",
                "stft_b1_pct", "ltft_b1_pct", "stft_b2_pct", "ltft_b2_pct",
                "maf_gps", "fuel_gph", "est_mpg", "fuel_rail_psi", "fuel_level_pct"
            };
            for (int i = 0; i < count; i++) {
                int idx = Math.min(n - 1, (int) Math.round(i * step));
                Map<String, Double> s = window.get(idx);
                JSONObject p = new JSONObject();
                for (String k : keys) {
                    Double v = s.get(k);
                    if (v != null) p.put(k, v);
                }
                pts.put(p);
            }
        }
        obj.put("points", pts);
        return obj;
    }

    private JSONObject buildTrends(int startAgoMin, int endAgoMin) throws Exception {
        long now = System.currentTimeMillis();
        long fromMs = now - (startAgoMin * 60_000L);
        long toMs = now - (endAgoMin * 60_000L);
        List<Map<String, Double>> window = new ArrayList<>();
        synchronized (sampleLock) {
            for (Map<String, Double> s : samples) {
                Double ts = s.get("ts");
                if (ts != null && ts >= fromMs && ts <= toMs) window.add(s);
            }
        }
        JSONObject obj = new JSONObject();
        obj.put("connected", btConnected);
        obj.put("adapter", adapterName);
        obj.put("vin", vehicleVin);
        obj.put("window_min_ago", startAgoMin + " to " + endAgoMin);
        obj.put("sample_count", window.size());
        if (!window.isEmpty()) {
            obj.put("stats", summarizeWindow(window));
        }
        return obj;
    }

    private JSONObject buildDriveSummary() throws Exception {
        List<Map<String, Double>> all;
        synchronized (sampleLock) {
            all = new ArrayList<>(samples);
        }
        JSONObject obj = new JSONObject();
        obj.put("connected", btConnected);
        obj.put("adapter", adapterName);
        obj.put("vin", vehicleVin);
        obj.put("sample_count", all.size());
        if (all.isEmpty()) return obj;

        long now = System.currentTimeMillis();
        Double firstTs = all.get(0).get("ts");
        long driveMins = firstTs != null ? Math.max(1, (long) ((now - firstTs) / 60_000.0)) : 0;
        obj.put("drive_minutes", driveMins);
        obj.put("overall", summarizeWindow(all));

        // 5-minute timeline slices (up to last 12 slices = 60 min) so PinoutAI can spot hard-driving stretches
        JSONArray buckets = new JSONArray();
        int bucketSize = 5;
        int maxLookback = (int) Math.min(60, ((driveMins + bucketSize - 1) / bucketSize) * bucketSize);
        for (int endMin = 0; endMin < maxLookback; endMin += bucketSize) {
            int startMin = endMin + bucketSize;
            long fromMs = now - (startMin * 60_000L);
            long toMs = now - (endMin * 60_000L);
            List<Map<String, Double>> w = new ArrayList<>();
            for (Map<String, Double> s : all) {
                Double ts = s.get("ts");
                if (ts != null && ts >= fromMs && ts < toMs) w.add(s);
            }
            if (!w.isEmpty()) {
                JSONObject b = new JSONObject();
                b.put("min_ago", startMin + "-" + endMin);
                b.put("stats", summarizeWindow(w));
                buckets.put(b);
            }
        }
        obj.put("timeline_5min", buckets);
        return obj;
    }

    private JSONObject queryReadOnlyUds(String hdr, String rax, String cmd, String cea) throws Exception {
        JSONObject obj = new JSONObject();
        String c = cmd != null ? cmd.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US) : "";
        String h = hdr != null ? hdr.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US) : "";
        String r = rax != null ? rax.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US) : "";
        String extAddr = cea != null ? cea.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US) : "";
        // Auto-detect BMW / MINI ISO-TP Extended CAN Addressing (header 6F1 + 3-hex rx 6XX -> target byte XX)
        if (extAddr.isEmpty() && "6F1".equals(h) && r.length() == 3 && r.startsWith("6")) {
            extAddr = r.substring(1, 3);
        }
        // Read-only whitelist: standard OBD modes 01/02/03/06/07/09/0A, Ford mode 10 test results, KWP/ISO Mode 21 (readDataByLocalIdentifier), and UDS 22 (ReadDataByIdentifier)
        // Mode 04 (clear codes) is deliberately absent: only /clear-dtcs may send it.
        if (c.length() < 4 || !(c.startsWith("01") || c.startsWith("02") || c.startsWith("03") || c.startsWith("06") || c.startsWith("10") || c.startsWith("1902") || c.startsWith("1800") || c.startsWith("07") || c.startsWith("09") || c.startsWith("0A") || c.startsWith("21") || c.startsWith("22"))) {
            obj.put("ok", false);
            obj.put("error", "Rejected: only read-only OBD/UDS commands (01/02/03/06/07/09/0A/10/21/22, and code lists 1902/1800) are allowed");
            return obj;
        }
        if (!btConnected) {
            obj.put("ok", false);
            obj.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError);
            return obj;
        }
        String raw;
        boolean changedHeader = !h.isEmpty() || !r.isEmpty() || !extAddr.isEmpty();
        synchronized (btLock) {
            try {
                if (!h.isEmpty()) setHeader(h, 1000);
                if (!extAddr.isEmpty()) sendElmCommand("ATCEA" + extAddr, 1000);
                if (!r.isEmpty()) sendElmCommand("ATCRA" + r, 1000);
                raw = sendElmLines(c, 3500);
            } finally {
                // Only touch headers if modified — restore exact protocol defaults (11-bit CAN, 29-bit CAN, or K-Line/J1850)
                if (changedHeader) {
                    try {
                        if (!extAddr.isEmpty()) sendElmCommand("ATCEA", 800);
                        if ("6".equals(protocolCode) || "8".equals(protocolCode)) {
                            sendElmCommand("ATSH7DF", 800);
                            sendElmCommand("ATCRA", 800);
                        } else if ("7".equals(protocolCode) || "9".equals(protocolCode)) {
                            sendElmCommand("ATCP18", 800);
                            sendElmCommand("ATSHDB33F1", 800);
                            sendElmCommand("ATCRA", 800);
                        } else {
                            sendElmCommand("ATD", 1000);
                            applyBaseElmSettings();
                            if (!protocolCode.isEmpty()) sendElmCommand("ATSP" + protocolCode, 1000);
                        }
                    } catch (Exception ignored) {}
                }
            }
        }
        obj.put("ok", true);
        obj.put("hdr", h);
        obj.put("rax", r);
        if (!extAddr.isEmpty()) obj.put("cea", extAddr);
        obj.put("cmd", c);
        obj.put("raw", raw.replace("\r", " ").replace("\n", " ").trim());
        obj.put("lines", raw);
        return obj;
    }

    /** Null when the car's reply to Mode 04 confirms the clear, else what to tell the driver. */
    static String clearProblem(String raw) {
        String hex = raw.toUpperCase(Locale.US).replaceAll("[^0-9A-F]", "");
        if (hex.endsWith("44") || hex.contains("4400")) return null;
        if (hex.contains("7F04")) return "The car refused. Turn the engine off, leave the key on, and try again.";
        return "The car did not confirm the clear: " + (raw.isEmpty() ? "no answer" : raw);
    }

    /** Mode 04, asked for by the driver on the app's page. Saves the codes first. */
    private JSONObject driverClearDtcs() throws Exception {
        JSONObject out = new JSONObject();
        out.put("ok", false);
        if (!btConnected) {
            out.put("error", "Not connected to the car");
            return out;
        }
        JSONObject before = readAllDtcs();
        try { before.put("freeze_frame", readFreezeFrame()); } catch (Exception ignored) {}
        before.put("captured_at_ms", System.currentTimeMillis());
        out.put("before", before);
        try (java.io.FileOutputStream f = openFileOutput("cleared_codes.jsonl", MODE_APPEND)) {
            f.write((before.toString() + "\n").getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            out.put("error", "Could not save the codes first, so nothing was cleared");
            return out;
        }
        String raw = sendElmCommand("04", 6000);
        out.put("raw_response", raw);
        String problem = clearProblem(raw);
        if (problem != null) {
            out.put("error", problem);
        } else {
            out.put("ok", true);
            try { out.put("after", readAllDtcs()); } catch (Exception ignored) {}
            try { out.put("readiness", readReadiness()); } catch (Exception ignored) {}
        }
        return out;
    }

    private interface Exchange { JSONObject run() throws Exception; }

    /** Points the adapter at one CAN module for the duration of an exchange, then points it back. */
    private JSONObject atModule(String hdr, String rax, Exchange exchange) throws Exception {
        synchronized (btLock) {
            try {
                sendElmCommand("ATSH" + hdr, 1000);
                sendElmCommand("ATCRA" + rax, 1000);
                return exchange.run();
            } finally {
                try {
                    sendElmCommand("ATSH7DF", 800);
                    sendElmCommand("ATCRA", 800);
                } catch (Exception ignored) {}
            }
        }
    }

    private void logAction(JSONObject record) {
        try (java.io.FileOutputStream f = openFileOutput("actions.jsonl", MODE_APPEND)) {
            f.write((record.toString() + "\n").getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {}
    }

    /**
     * The only commands, besides clearing emissions codes, that change anything in the car:
     * the standard EVAP seal (service 08 test 01) and clearing one module's codes (UDS 14).
     * The command bytes are fixed here; the page chooses the action and the module, never the bytes.
     */
    private JSONObject driverAction(JSONObject req) throws Exception {
        JSONObject out = new JSONObject();
        out.put("ok", false);
        String action = req.optString("action");
        if (!btConnected || protocolCode.isEmpty()) {
            out.put("error", "Not connected to the car");
            return out;
        }
        boolean can = !isLegacyProtocol();
        String pad = can ? "" : "0000000000"; // older buses expect the five data bytes spelled out
        if ("evap_check".equals(action)) {
            out.put("ok", true);
            out.put("supported", Readings.evapSupported(sendElmLines("0800" + pad, 5000), can));
            return out;
        }
        if (!"RUN".equals(req.optString("confirm"))) {
            out.put("error", "Not confirmed");
            return out;
        }
        // Nothing is sent unless the car itself says, right now, that it is standing still.
        List<Integer> speed = parseMode01Bytes(sendElmCommand("010D", 2500), "0D");
        if (speed == null || speed.isEmpty()) {
            out.put("error", "Couldn't confirm the car is stopped, so nothing was sent.");
            return out;
        }
        if (speed.get(0) != 0) {
            out.put("error", "Stop the car first.");
            return out;
        }
        JSONObject record = new JSONObject().put("at_ms", System.currentTimeMillis()).put("action", action).put("vin", vehicleVin);
        if ("evap".equals(action)) {
            if (!Readings.evapSupported(sendElmLines("0800" + pad, 5000), can)) {
                out.put("error", "This car doesn't offer the EVAP seal test.");
                return out;
            }
            String problem = Readings.evapProblem(sendElmLines("0801" + pad, 6000));
            out.put("ok", problem == null);
            if (problem != null) out.put("error", problem);
        } else if ("clear_module".equals(action)) {
            String hdr = req.optString("hdr").toUpperCase(Locale.US);
            String rax = req.optString("rax").toUpperCase(Locale.US);
            if (!("6".equals(protocolCode) || "8".equals(protocolCode))) {
                out.put("error", "Clearing single modules needs a CAN car.");
                return out;
            }
            if (!hdr.matches("7[0-9A-E][0-9A-F]|6F[0-9A-F]") || !rax.matches("[0-9A-F]{3}") || "7DF".equals(hdr)) {
                out.put("error", "That isn't a module address.");
                return out;
            }
            record.put("module", hdr);
            out = atModule(hdr, rax, () -> {
                JSONObject result = new JSONObject();
                String before = sendElmLines("1902FF", 4000);
                record.put("codes_before_raw", before);
                result.put("before_raw", before);
                logAction(record); // keep the old codes even if the clear goes wrong
                String problem = Readings.moduleClearProblem(sendElmLines("14FFFFFF", 6000));
                result.put("ok", problem == null);
                if (problem != null) result.put("error", problem);
                return result;
            });
        } else {
            out.put("error", "Unknown action");
            return out;
        }
        record.put("ok", out.optBoolean("ok"));
        logAction(record);
        return out;
    }

    // Code meanings from the library shipped inside the app (same answer shape as the built-in engine).
    private JSONObject lookupDtc(String code) throws Exception {
        String up = code == null ? "" : code.trim().toUpperCase(Locale.US);
        JSONArray list = new JSONArray();
        java.io.File db = new java.io.File(getFilesDir(), "pinout_mobile.db");
        if (!db.isFile()) {
            java.io.File part = new java.io.File(getFilesDir(), "pinout_mobile.db.bridge");
            try (InputStream in = getAssets().open("pinout_mobile.db");
                 OutputStream os = new java.io.FileOutputStream(part)) {
                byte[] buf = new byte[16384]; int n;
                while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            }
            if (!part.renameTo(db)) db = part;
        }
        try (android.database.sqlite.SQLiteDatabase d = android.database.sqlite.SQLiteDatabase.openDatabase(
                     db.getAbsolutePath(), null, android.database.sqlite.SQLiteDatabase.OPEN_READONLY);
             android.database.Cursor c = d.rawQuery(
                     "SELECT make, description, possible_causes FROM dtcs WHERE UPPER(code)=? ORDER BY make!='' LIMIT 10", new String[]{up})) {
            while (c.moveToNext()) {
                list.put(new JSONObject().put("make", c.getString(0)).put("description", c.getString(1)).put("causes", c.getString(2)));
            }
        }
        return new JSONObject().put("code", up).put("entries", list);
    }

    // ELM adapters take a 29-bit id in two parts: the top byte with ATCP, the other three with ATSH.
    private void setHeader(String header, int timeoutMs) throws Exception {
        if (header.length() == 8) {
            sendElmCommand("ATCP" + header.substring(0, 2), timeoutMs);
            sendElmCommand("ATSH" + header.substring(2), timeoutMs);
        } else {
            sendElmCommand("ATSH" + header, timeoutMs);
        }
    }

    // Read-only probe of one control module (stored codes and identification).
    private JSONObject scanModule(String hdrIn, String raxIn) throws Exception {
        JSONObject out = new JSONObject();
        String hdr = hdrIn == null ? "" : hdrIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        String rax = raxIn == null ? "" : raxIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        out.put("hdr", hdr); out.put("rax", rax);
        if (!btConnected) { out.put("ok", false); out.put("error", "OBD not connected"); return out; }
        boolean shortBus = "6".equals(protocolCode) || "8".equals(protocolCode);
        boolean longBus = "7".equals(protocolCode) || "9".equals(protocolCode);
        boolean legacy = isLegacyProtocol();
        if (!shortBus && !longBus && !legacy) { out.put("ok", false); out.put("error", protocolCode.isEmpty() ? "Still connecting to the car. Try again in a moment." : "A module scan needs a CAN car or J1850/K-line"); return out; }
        if (legacy) {
            // J1850/K-line car (the 2000 Grand Marquis is PWM): 3-digit address, no ISO-TP.
            if (!hdr.matches("[0-9A-F]{3}")) { out.put("ok", false); out.put("error", "This car uses 3-digit J1850 addresses, like 7E0"); return out; }
            scanModuleJ1850(hdr, out);
            return out;
        }
        String id = longBus ? "18DA[0-9A-F]{4}" : "[0-9A-F]{3}";
        if (!hdr.matches(id) || (!rax.isEmpty() && !rax.matches(id))) {
            out.put("ok", false); out.put("error", longBus ? "This car uses 29-bit addresses (18DAxxF1)" : "This car uses 3-digit addresses"); return out;
        }
        synchronized (btLock) {
            try {
                setHeader(hdr, 800);
                if (!rax.isEmpty()) sendElmCommand("ATCRA" + rax, 800);
                String dtcRaw = sendElmCommand("1902FF", 3500);
                String pl = UdsParse.payloadHex(dtcRaw);
                if (pl.isEmpty()) { out.put("ok", true); out.put("responded", false); return out; }
                out.put("responded", true);
                String nrc = UdsParse.negativeResponse(pl, "19");
                java.util.List<UdsParse.Dtc> dtcs = UdsParse.parseDtcReport(pl);
                JSONArray arr = new JSONArray();
                if (dtcs != null) {
                    for (UdsParse.Dtc d : dtcs) {
                        JSONObject o = new JSONObject();
                        o.put("code", d.code); o.put("ftb", d.ftb); o.put("status", UdsParse.statusFlags(d.status));
                        try {
                            JSONArray e = lookupDtc(d.code).optJSONArray("entries");
                            if (e != null && e.length() > 0) o.put("description", e.getJSONObject(0).optString("description", ""));
                        } catch (Exception ignored) {}
                        arr.put(o);
                    }
                    out.put("dtcs", arr);
                    out.put("dtc_count", arr.length());
                } else if (nrc != null) {
                    out.put("dtc_note", "Module answered but does not support this request (NRC " + nrc + ")");
                } else {
                    out.put("dtc_note", "Unrecognised reply");
                    out.put("raw", dtcRaw);
                }
                JSONObject ident = new JSONObject();
                for (String did : new String[]{"F190", "F188", "F111", "F113"}) {
                    String r = sendElmCommand("22" + did, 2500);
                    String data = UdsParse.didData(UdsParse.payloadHex(r), did);
                    if (data != null && !data.isEmpty()) {
                        String ascii = UdsParse.printableAscii(data);
                        ident.put(did, ascii.isEmpty() ? data : ascii);
                    }
                }
                if (ident.length() > 0) out.put("ident", ident);
                out.put("ok", true);
            } finally {
                try {
                    sendElmCommand("ATCRA", 600);
                    if (longBus) { sendElmCommand("ATCP18", 600); sendElmCommand("ATSHDB33F1", 600); }
                    else sendElmCommand("ATSH7DF", 600);
                } catch (Exception ignored) {}
            }
        }
        return out;
    }

    // J1850/K-line module probe: mode 03 stored codes, VIN + CalID, Ford DID family.
    // Restore is the heavy ATD path (same shape queryReadOnlyUds uses off-CAN).
    private void scanModuleJ1850(String hdr, JSONObject out) throws Exception {
        synchronized (btLock) {
            try {
                setHeader(hdr, 900);
                String dtcRaw = sendElmLines("03", 3000);
                Readings.Codes stored = Readings.decodeDtcs(dtcRaw, "43", false);
                if (stored.answered) {
                    out.put("responded", true);
                    out.put("dtcs", new JSONArray(stored.codes));
                    out.put("dtc_count", stored.codes.size());
                } else {
                    out.put("responded", false);
                    out.put("dtc_note", "No answer to mode 03 at this address");
                    out.put("raw", dtcRaw.replace("\r", " ").replace("\n", " ").trim());
                }
                JSONObject ident = new JSONObject();
                String vinRaw = sendElmCommand("0902", 2800);
                if (elmAnswered(vinRaw)) ident.put("vin", vinRaw);
                String calRaw = sendElmCommand("0904", 3200);
                if (elmAnswered(calRaw)) ident.put("calid", calRaw);
                for (String did : new String[]{"222211", "222212", "222213"}) {
                    String r = sendElmCommand(did, 2500);
                    String hex = UdsParse.payloadHex(r);
                    if (!hex.isEmpty()) ident.put(did.substring(2), UdsParse.printableAscii(hex));
                }
                if (ident.length() > 0) out.put("ident", ident);
                out.put("ok", true);
            } finally {
                try { sendElmCommand("ATD", 900); applyBaseElmSettings(); if (!protocolCode.isEmpty()) sendElmCommand("ATSP" + protocolCode, 1200); } catch (Exception ignored) {}
            }
        }
    }

    // ---- Ford / FORScan toolkit (3.27.0) ---------------------------------------
    // Evidence first: the 2026-12-25 Grand Marquis probe hit only 7E0 and read all-dead,
    // but Ford's SCP-era PIDs ride 720/726 (replies from 728) per the signalsets, and the
    // bridge was flaky all afternoon. So every probe sweeps headers x commands and logs
    // the raw reply per combination — NO DATA at one address proves nothing.
    // Recipe: ~/pcm-re/forscan/FORSCAN_KNOWLEDGE.md

    private static final String[] FORD_HDRS_J1850 = {"7DF", "7E0", "720", "726"};
    private static final String[] FORD_HDRS_CAN = {"7DF", "18DA10F1", "18DA11F1"};
    // 03/06/09/10 housekeeping + live Mode 22 samples: MAP (F40B), misfire events (0345),
    // per-cyl misfire accel cyl 1 (0382). 22s ride 720/726 on SCP-era calibrations.
    private static final String[] FORD_PROBE_CMDS = {"03", "0600", "0620", "06A0", "0902", "0904", "1000", "22F40B", "220345", "220382"};

    // Best-effort EEC-V on-demand/self-test code notes (Ford manual families). The raw
    // replies are always logged; these are only a courtesy decode.
    private static final Map<String, String> SELFTEST_CODE_NOTES = new LinkedHashMap<>();
    static {
        SELFTEST_CODE_NOTES.put("10", "Separator code (between on-demand and memory codes)");
        SELFTEST_CODE_NOTES.put("90", "Cylinder balance test: all cylinders OK");
        SELFTEST_CODE_NOTES.put("14", "On-demand misfire family (per-cylinder; confirm against the manual)");
        SELFTEST_CODE_NOTES.put("15", "On-demand misfire family (per-cylinder; confirm against the manual)");
        SELFTEST_CODE_NOTES.put("16", "On-demand misfire family (per-cylinder; confirm against the manual)");
        SELFTEST_CODE_NOTES.put("17", "On-demand misfire family (per-cylinder; confirm against the manual)");
        SELFTEST_CODE_NOTES.put("18", "On-demand misfire family (per-cylinder; confirm against the manual)");
        SELFTEST_CODE_NOTES.put("998", "ER test error: IAT/ECT/MAP/TP out of range");
        SELFTEST_CODE_NOTES.put("783", "Serial link output check fail");
        SELFTEST_CODE_NOTES.put("784", "EGR output check fail");
        SELFTEST_CODE_NOTES.put("785", "Canister purge output check fail");
        SELFTEST_CODE_NOTES.put("786", "PIL output check fail");
        SELFTEST_CODE_NOTES.put("787", "Fuel pump output check fail");
        SELFTEST_CODE_NOTES.put("788", "A/C control relay output check fail");
        SELFTEST_CODE_NOTES.put("789", "Recirculation override output check fail");
        SELFTEST_CODE_NOTES.put("791", "Electro drive fan 1 output check fail");
        SELFTEST_CODE_NOTES.put("792", "Electro drive fan 2 output check fail");
        SELFTEST_CODE_NOTES.put("793", "Electro drive fan 3 output check fail");
        SELFTEST_CODE_NOTES.put("794", "Electro drive fan 4 output check fail");
        SELFTEST_CODE_NOTES.put("795", "Broadband manifold output check fail");
        SELFTEST_CODE_NOTES.put("837", "Evaporator temperature sensor shorted to ground");
        SELFTEST_CODE_NOTES.put("838", "Evaporator temperature sensor shorted to B+");
        SELFTEST_CODE_NOTES.put("839", "Evaporator temperature sensor out of calibration");
        SELFTEST_CODE_NOTES.put("844", "Vehicle immobilized: no enable code from the BCM");
        SELFTEST_CODE_NOTES.put("845", "Vehicle immobilized: BCM still in plant mode");
    }

    /** Did the adapter actually get bytes back, or is this silence/NO DATA/error text? */
    private static boolean elmAnswered(String raw) {
        if (raw == null) return false;
        String up = raw.toUpperCase(Locale.US);
        if (up.isEmpty()) return false;
        if (up.contains("NO DATA") || up.contains("STOPPED") || up.contains("UNABLE TO CONNECT")
                || up.contains("CAN ERROR") || up.contains("DATA ERROR") || up.contains("RX ERROR")
                || up.contains("BUS ERROR") || up.contains("BUFFER FULL") || up.contains("UNKNOWN COMMAND")
                || up.contains("SUBJECT TO")) return false;
        return up.replaceAll("[^0-9A-F]", "").length() >= 4;
    }

    private static String cleanElm(String raw) {
        return raw == null ? "" : raw.replace("\r", " ").replace("\n", " ").trim();
    }

    private static void restoreBusDefaults(ObdBridgeService self, String protocolCode) throws Exception {
        try {
            self.sendElmCommand("ATD", 900);
            self.applyBaseElmSettings();
            if (!protocolCode.isEmpty()) self.sendElmCommand("ATSP" + protocolCode, 1200);
        } catch (Exception ignored) {}
    }

    private JSONObject fordAction(String action, String hdr, String cmds) throws Exception {
        String a = action == null ? "" : action.trim().toLowerCase(Locale.US);
        if ("calid".equals(a)) return fordCalid();
        return fordProbe(hdr, cmds);
    }

    // Header x command matrix. Blank hdr = sweep the plausible addresses for this protocol.
    private JSONObject fordProbe(String hdrIn, String cmdsIn) throws Exception {
        JSONObject out = new JSONObject();
        if (!btConnected) { out.put("ok", false); out.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError); return out; }
        List<String> cmds = new ArrayList<>();
        for (String c : (cmdsIn == null ? "" : cmdsIn).toUpperCase(Locale.US).split("[,;\\s]+")) {
            c = c.replaceAll("[^0-9A-F]", "");
            if (c.length() >= 4 && !cmds.contains(c)) cmds.add(c);
        }
        if (cmds.isEmpty()) cmds.addAll(Arrays.asList(FORD_PROBE_CMDS));
        List<String> hdrs = new ArrayList<>();
        String h = hdrIn == null ? "" : hdrIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        if (!h.isEmpty()) hdrs.add(h);
        else if (isLegacyProtocol()) hdrs.addAll(Arrays.asList(FORD_HDRS_J1850));
        else hdrs.addAll(Arrays.asList(FORD_HDRS_CAN));
        JSONArray results = new JSONArray();
        synchronized (btLock) {
            for (String hdr : hdrs) {
                try { setHeader(hdr, 1000); } catch (Exception e) { continue; }
                for (String cmd : cmds) {
                    JSONObject r = new JSONObject();
                    r.put("hdr", hdr);
                    r.put("cmd", cmd);
                    try {
                        String raw = cleanElm(sendElmLines(cmd, 2200));
                        r.put("raw", raw);
                        r.put("answered", elmAnswered(raw));
                    } catch (Exception e) {
                        r.put("raw", "");
                        r.put("answered", false);
                    }
                    results.put(r);
                }
                // Point it back after each header so one sleepy PCM can't poison the next.
                restoreBusDefaults(this, protocolCode);
            }
        }
        int answered = 0;
        for (int i = 0; i < results.length(); i++) if (results.getJSONObject(i).optBoolean("answered")) answered++;
        out.put("ok", true).put("protocol", protocolCode).put("protocol_name", protocolNameForCode(protocolCode))
                .put("headers_tried", new JSONArray(hdrs)).put("results", results).put("answered_count", answered);
        return out;
    }

    // Calibration ID + computer info: mode 09 family, then the Ford 0x2211xx DID area,
    // walking headers until something answers. Every row keeps raw + hex + ascii.
    private JSONObject fordCalid() throws Exception {
        JSONObject out = new JSONObject();
        if (!btConnected) { out.put("ok", false); out.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError); return out; }
        List<String> hdrs = isLegacyProtocol()
                ? Arrays.asList("", "7DF", "7E0")
                : Arrays.asList("", "7DF", "18DA10F1");
        JSONArray rows = new JSONArray();
        synchronized (btLock) {
            for (String cmd : new String[]{"0904", "0906", "090A", "222211", "222212", "222213"}) {
                JSONObject row = new JSONObject();
                row.put("cmd", cmd);
                String best = "", bestHdr = "";
                for (String hdr : hdrs) {
                    try {
                        if (hdr.isEmpty()) sendElmCommand("ATD", 800);
                        else setHeader(hdr, 900);
                        String raw = cleanElm(sendElmLines(cmd, 3200));
                        if (elmAnswered(raw)) { best = raw; bestHdr = hdr; break; }
                    } catch (Exception ignored) {}
                }
                row.put("hdr", bestHdr);
                row.put("answered", !best.isEmpty());
                row.put("raw", best);
                String hex = UdsParse.payloadHex(best);
                row.put("hex", hex);
                row.put("ascii", hex.isEmpty() ? "" : UdsParse.printableAscii(hex));
                rows.put(row);
                restoreBusDefaults(this, protocolCode);
            }
        }
        out.put("ok", true).put("protocol", protocolCode).put("rows", rows);
        return out;
    }

    // SEED — candidate steps, every raw reply logged. The exact electronic on-demand
    // trigger FORScan uses is not yet extracted (FORSCAN_KNOWLEDGE.md §3), so the runner
    // walks the plausible address/command combinations and we refine the seed at the car
    // without restructuring: steps are {"AT"|"CMD", value, waitMs}.
    private List<String[]> selftestSteps(String test) {
        List<String[]> steps = new ArrayList<>();
        boolean legacy = isLegacyProtocol();
        boolean continuous = "continuous".equals(test);
        String[] hdrs = continuous
                ? (legacy ? new String[]{"7DF", "7E0"} : new String[]{"7DF"})
                : (legacy ? FORD_HDRS_J1850 : new String[]{"7DF", "18DA10F1"});
        String[] cmds = continuous
                ? new String[]{"03", "07", "0A", "06A0"}
                : new String[]{"03", "0904", "0600", "06A0", "1000"};
        for (String hdr : hdrs) {
            steps.add(new String[]{"AT", "ATSH" + hdr, "0"});
            for (String cmd : cmds) steps.add(new String[]{"CMD", cmd, continuous ? "2400" : "2200"});
        }
        return steps;
    }

    private JSONObject fordSelftest(String testIn) throws Exception {
        String test = testIn == null ? "" : testIn.trim().toLowerCase(Locale.US);
        if (!"koer".equals(test) && !"continuous".equals(test)) test = "koeo";
        JSONObject out = new JSONObject();
        if (!btConnected) { out.put("ok", false); out.put("error", lastError.isEmpty() ? "Not connected to adapter" : lastError); return out; }
        boolean can = !isLegacyProtocol();
        List<String[]> steps = selftestSteps(test);
        JSONArray log = new JSONArray();
        synchronized (btLock) {
            for (String[] st : steps) {
                JSONObject step = new JSONObject();
                step.put("step", st[1]);
                String raw = "";
                try {
                    raw = "AT".equals(st[0]) ? sendElmCommand(st[1], 1300) : cleanElm(sendElmLines(st[1], Integer.parseInt(st[2])));
                } catch (Exception e) {
                    step.put("error", String.valueOf(e.getMessage()));
                }
                step.put("raw", raw);
                step.put("answered", elmAnswered(raw));
                if ("CMD".equals(st[0]) && st[1].startsWith("03") && step.optBoolean("answered")) {
                    try {
                        Readings.Codes codes = Readings.decodeDtcs(raw, "43", can);
                        if (codes.answered && !codes.codes.isEmpty()) {
                            step.put("codes", new JSONArray(codes.codes));
                            JSONArray notes = new JSONArray();
                            for (String c : codes.codes) {
                                String note = SELFTEST_CODE_NOTES.get(c);
                                if (note == null && c.length() >= 3) note = SELFTEST_CODE_NOTES.get(c.substring(c.length() - 3));
                                notes.put(note == null ? c : c + ": " + note);
                            }
                            step.put("notes", notes);
                        }
                    } catch (Exception ignored) {}
                }
                log.put(step);
            }
            restoreBusDefaults(this, protocolCode);
        }
        int answered = 0;
        for (int i = 0; i < log.length(); i++) if (log.getJSONObject(i).optBoolean("answered")) answered++;
        out.put("ok", true).put("test", test).put("protocol", protocolCode).put("steps", log)
                .put("answered_count", answered).put("step_count", log.length());
        return out;
    }

    // ============ WRITE SIDE (phase 2, 2026-12-25): service functions, triple-gated ============
    // Not tune writing — FORScan-style service commands: security access (27), routine
    // control (31), IO control (2F), clear-DTCs (04), clear-info (14), session control (10).
    // Gates: (1) service-byte whitelist below, (2) dry-run vs explicit confirm=yes,
    // (3) before/after DTC+readiness evidence appended to writes.jsonl.
    // Presets are seeds (confidence + sources: FORSCAN_KNOWLEDGE.md §9) — raw hex always
    // overrides, and the dry run shows the exact bytes before anything touches the bus.

    private static final Map<String, String[]> WRITE_PRESETS = new LinkedHashMap<>();
    static {
        // {cmd hex, confidence, note}
        WRITE_PRESETS.put("sess",      new String[]{"1002",       "high",   "Extended diagnostic session (mode 10 sub-function 02)"});
        WRITE_PRESETS.put("sessdef",   new String[]{"1003",       "high",   "Back to the default diagnostic session (mode 10 sub-function 03)"});
        WRITE_PRESETS.put("clrinfo",   new String[]{"14FF",       "high",   "Mode 14 clear-info for every control module (group FF)"});
        WRITE_PRESETS.put("pump",      new String[]{"3101810100", "medium", "Fuel pump key-on-early: routine start, RID 8101, empty option record. Seed — verify at the car"});
        WRITE_PRESETS.put("pumpstop",  new String[]{"31028101",   "medium", "Routine stop for RID 8101 (fuel pump)"});
        WRITE_PRESETS.put("purge",     new String[]{"3101810200", "medium", "Canister purge service routine: routine start, RID 8102. Seed — verify at the car"});
        WRITE_PRESETS.put("purgestop", new String[]{"31028102",   "medium", "Routine stop for RID 8102 (purge)"});
    }

    private static boolean writeServiceAllowed(String cmd) {
        String svc = cmd.substring(0, 2);
        return svc.equals("27") || svc.equals("31") || svc.equals("2F") || svc.equals("04") || svc.equals("14") || svc.equals("10");
    }

    private JSONObject writeCommand(String cmdIn, String hdrIn, String raxIn, String presetIn, String confirmIn) throws Exception {
        JSONObject out = new JSONObject();
        String preset = presetIn == null ? "" : presetIn.trim().toLowerCase(Locale.US);
        String[] meta = WRITE_PRESETS.get(preset);
        String cmd = cmdIn == null ? "" : cmdIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        if (cmd.isEmpty() && meta != null) cmd = meta[0];
        if (cmd.isEmpty()) {
            out.put("ok", false);
            out.put("error", "Give a hex cmd or one of the presets: " + String.join(", ", WRITE_PRESETS.keySet()));
            return out;
        }
        if (cmd.length() % 2 != 0 || cmd.length() < 4 || cmd.length() > 32) {
            out.put("ok", false);
            out.put("error", "cmd must be 2-16 bytes of hex, got: " + cmd);
            return out;
        }
        if (!writeServiceAllowed(cmd)) {
            out.put("ok", false);
            out.put("error", "Service byte " + cmd.substring(0, 2) + " is not a write service. Allowed: 27 security access, 31 routine control, 2F IO control, 04 clear DTCs, 14 clear-info, 10 session control. Reads go through /query.");
            return out;
        }
        String hdr = hdrIn == null ? "" : hdrIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        String rax = raxIn == null ? "" : raxIn.replaceAll("[^0-9A-Fa-f]", "").toUpperCase(Locale.US);
        boolean confirmed = "yes".equalsIgnoreCase(confirmIn) || "true".equalsIgnoreCase(confirmIn) || "1".equals(confirmIn);
        out.put("ok", true);
        if (!preset.isEmpty()) out.put("preset", preset);
        out.put("cmd", cmd);
        if (!hdr.isEmpty()) out.put("hdr", hdr);
        if (!rax.isEmpty()) out.put("rax", rax);
        out.put("service", cmd.substring(0, 2));
        out.put("protocol", protocolCode);
        if (meta != null) { out.put("confidence", meta[1]); out.put("note", meta[2]); }
        out.put("confirmed", confirmed);
        if (!confirmed) {
            // Gate 2: dry run. Zero bus traffic — show exactly what would go out.
            out.put("mode", "dry");
            out.put("would_send", (hdr.isEmpty() ? "auto header" : hdr + " header") + " → " + cmd + (rax.isEmpty() ? "" : " (reply " + rax + ")"));
            out.put("log_preview", "writes.jsonl ← preset " + (preset.isEmpty() ? "(raw)" : preset) + ", " + cmd + ", before/after DTC + readiness snapshots");
            return out;
        }
        out.put("mode", "executed");
        if (!btConnected) {
            out.put("ok", false);
            out.put("error", "Not connected to adapter" + (lastError.isEmpty() ? "" : " (" + lastError + ")"));
            return out;
        }
        // Gate 3: evidence. Snapshot before, send, snapshot after, log all of it.
        JSONObject before = new JSONObject();
        try { before.put("dtcs", readAllDtcs()); } catch (Exception e) { before.put("dtcs_error", String.valueOf(e.getMessage())); }
        try { before.put("readiness", readReadiness()); } catch (Exception e) { before.put("readiness_error", String.valueOf(e.getMessage())); }
        before.put("captured_at_ms", System.currentTimeMillis());
        out.put("before", before);

        String raw;
        boolean changedHeader = !hdr.isEmpty() || !rax.isEmpty();
        synchronized (btLock) {
            try {
                if (!hdr.isEmpty()) setHeader(hdr, 1000);
                if (!rax.isEmpty()) sendElmCommand("ATCRA" + rax, 1000);
                raw = cleanElm(sendElmLines(cmd, 20000));   // routines can run 10-20 s (fuel pump spin-up)
            } finally {
                // Same bus restore as queryReadOnlyUds — only touch what we changed.
                if (changedHeader) {
                    try {
                        if ("6".equals(protocolCode) || "8".equals(protocolCode)) {
                            sendElmCommand("ATSH7DF", 800);
                            sendElmCommand("ATCRA", 800);
                        } else if ("7".equals(protocolCode) || "9".equals(protocolCode)) {
                            sendElmCommand("ATCP18", 800);
                            sendElmCommand("ATSHDB33F1", 800);
                            sendElmCommand("ATCRA", 800);
                        } else {
                            sendElmCommand("ATD", 1000);
                            applyBaseElmSettings();
                            if (!protocolCode.isEmpty()) sendElmCommand("ATSP" + protocolCode, 1000);
                        }
                    } catch (Exception ignored) {}
                }
            }
        }
        boolean answered = elmAnswered(raw);
        out.put("raw", raw);
        out.put("answered", answered);
        JSONObject after = new JSONObject();
        try { after.put("dtcs", readAllDtcs()); } catch (Exception e) { after.put("dtcs_error", String.valueOf(e.getMessage())); }
        try { after.put("readiness", readReadiness()); } catch (Exception e) { after.put("readiness_error", String.valueOf(e.getMessage())); }
        after.put("captured_at_ms", System.currentTimeMillis());
        out.put("after", after);

        JSONObject rec = new JSONObject();
        rec.put("ts_ms", System.currentTimeMillis());
        rec.put("preset", preset);
        rec.put("cmd", cmd);
        rec.put("hdr", hdr);
        rec.put("rax", rax);
        rec.put("service", cmd.substring(0, 2));
        rec.put("confidence", meta != null ? meta[1] : "raw");
        rec.put("vin", vehicleVin);
        rec.put("protocol_code", protocolCode);
        rec.put("adapter", adapterName);
        rec.put("raw", raw);
        rec.put("answered", answered);
        rec.put("before", before);
        rec.put("after", after);
        appendWriteLog(rec);
        return out;
    }

    private void appendWriteLog(JSONObject rec) {
        try (java.io.FileOutputStream f = openFileOutput("writes.jsonl", MODE_APPEND)) {
            f.write((rec.toString() + "\n").getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {}
    }

    // The write ledger, newest last. Read-only file reader for the UI and the voice lane.
    private JSONObject readWriteLog(int lines) throws Exception {
        JSONObject out = new JSONObject();
        java.io.File f = new java.io.File(getFilesDir(), "writes.jsonl");
        JSONArray arr = new JSONArray();
        if (f.exists()) {
            List<String> all = new ArrayList<>();
            try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.FileReader(f))) {
                String l;
                while ((l = r.readLine()) != null && !l.trim().isEmpty()) all.add(l);
            }
            int from = Math.max(0, all.size() - lines);
            for (int i = from; i < all.size(); i++) {
                try { arr.put(new JSONObject(all.get(i))); } catch (Exception e) { arr.put(all.get(i)); }
            }
        }
        out.put("ok", true).put("count", arr.length()).put("writes", arr);
        return out;
    }

    // Decodes a custom sensor's reply with its formula, like the built-in engine does.
    private static void addFormulaValue(JSONObject resp, String formula, String unit) throws Exception {
        String cmd = resp.optString("cmd");
        if (!resp.optBoolean("ok") || cmd.length() < 4) return;
        String prefix = cmd.startsWith("22") ? "62" + cmd.substring(2)
                : cmd.startsWith("21") ? "61" + cmd.substring(2)
                : cmd.startsWith("01") ? "41" + cmd.substring(2) : "";
        String clean = com.pinoutai.app.Readings.joinReply(resp.optString("lines"));
        int at = prefix.isEmpty() ? -1 : clean.indexOf(prefix);
        if (at < 0) return;
        String tail = clean.substring(at + prefix.length());
        List<Integer> bytes = new ArrayList<>();
        for (int i = 0; i + 1 < tail.length() && bytes.size() < 16; i += 2) bytes.add(Integer.parseInt(tail.substring(i, i + 2), 16));
        resp.put("bytes", new JSONArray(bytes));
        if (formula == null || formula.trim().isEmpty()) return;
        Double value = com.pinoutai.app.PinoutFormulaEval.evalFormula(java.net.URLDecoder.decode(formula, "UTF-8"), bytes);
        if (value != null) resp.put("value", value).put("unit", unit);
    }

    private static String extractQueryParam(String path, String key) {
        int q = path.indexOf('?');
        if (q < 0) return "";
        String[] pairs = path.substring(q + 1).split("&");
        for (String p : pairs) {
            int eq = p.indexOf('=');
            if (eq > 0 && p.substring(0, eq).equals(key)) {
                return p.substring(eq + 1);
            }
        }
        return "";
    }

    // ---- new trouble codes: look every few minutes, keep the readings, tell the driver -------
    private static final String ALERT_CHANNEL = "pinoutai_code_alerts";

    private void startCodeWatcher() {
        Thread watcher = new Thread(() -> {
            long last = 0;
            while (running && watcherThread == Thread.currentThread()) {
                try {
                    Thread.sleep(5000);
                    if (!btConnected) { last = 0; continue; }
                    if (last != 0 && System.currentTimeMillis() - last < 180_000L) continue;
                    if (last == 0) Thread.sleep(20_000);            // let the first readings arrive
                    last = System.currentTimeMillis();
                    checkForNewCodes();
                } catch (InterruptedException stop) {
                    return;
                } catch (Exception ignored) {}                      // try again next round
            }
        }, "PinoutCodeWatch");
        watcherThread = watcher;
        watcher.start();
    }

    private volatile Thread watcherThread;

    private void checkForNewCodes() throws Exception {
        JSONObject read = readAllDtcs();
        if (!read.optBoolean("connected") || !read.has("active")) return;
        android.content.SharedPreferences prefs = getSharedPreferences("alerts", MODE_PRIVATE);
        String key = "known_" + vehicleVin;
        Set<String> known = prefs.getStringSet(key, Collections.<String>emptySet());
        Set<String> now = new java.util.LinkedHashSet<>();
        for (String list : new String[]{"active", "pending"}) {
            JSONArray codes = read.optJSONArray(list);
            for (int i = 0; codes != null && i < codes.length(); i++) now.add(codes.getString(i));
        }
        JSONArray fresh = new JSONArray();
        List<String> names = new ArrayList<>();
        for (String code : now) {
            if (known.contains(code)) continue;
            JSONArray found = lookupDtc(code).optJSONArray("entries");
            String meaning = found != null && found.length() > 0 ? found.getJSONObject(0).optString("description") : "";
            fresh.put(new JSONObject().put("code", code).put("description", meaning));
            names.add((code + " " + meaning).trim());
        }
        prefs.edit().putStringSet(key, now).apply();           // a code cleared and back again alerts again
        if (fresh.length() == 0) return;
        JSONObject saved = new JSONObject();
        try { saved.put("freeze_frame", readFreezeFrame()); } catch (Exception ignored) {}
        saved.put("readings", new JSONObject(new java.util.HashMap<String, Object>(latest)));
        prefs.edit().putString("last", new JSONObject().put("ts", System.currentTimeMillis()).put("codes", fresh).put("freeze", saved).toString()).apply();
        notifyNewCodes(android.text.TextUtils.join(", ", names));
    }

    private void notifyNewCodes(String text) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (nm.getNotificationChannel(ALERT_CHANNEL) == null) {
            nm.createNotificationChannel(new NotificationChannel(ALERT_CHANNEL, "New trouble codes", NotificationManager.IMPORTANCE_DEFAULT));
        }
        PendingIntent open = PendingIntent.getActivity(this, 7,
                new Intent(this, com.pinoutai.app.MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        nm.notify(8770, new Notification.Builder(this, ALERT_CHANNEL)
                .setContentTitle("New trouble code")
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text + "\nOpen PinoutAI to have it explained."))
                .setSmallIcon(android.R.drawable.stat_notify_error)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }

    public static JSONObject lastCodeAlert(android.content.Context ctx) {
        try {
            String last = ctx.getSharedPreferences("alerts", android.content.Context.MODE_PRIVATE).getString("last", "");
            return last.isEmpty() ? new JSONObject() : new JSONObject(last);
        } catch (Exception e) { return new JSONObject(); }
    }

    private void startHttpServer() {
        httpThread = new Thread(() -> {
            try {
                for (int attempt = 0; running; attempt++) {
                    try {
                        ServerSocket server = new ServerSocket();
                        server.setReuseAddress(true);
                        server.bind(new java.net.InetSocketAddress(InetAddress.getByName("127.0.0.1"), HTTP_PORT), 16);
                        httpServer = server;
                        break;
                    } catch (java.io.IOException busy) {
                        if (attempt >= 20) throw busy;
                        Thread.sleep(500);
                    }
                }
                while (running) {
                    Socket client = httpServer.accept();
                    new Thread(() -> handleClient(client)).start();
                }
            } catch (Exception ignored) {
            }
        }, "ObdHttpServer");
        httpThread.start();
    }

    private JSONObject buildConfigJson() throws Exception {
        initDefaultPidConfig();
        JSONObject cfg = new JSONObject();
        cfg.put("cycle_ms", cfgCycleMinMs);
        cfg.put("adaptive_timing", cfgAdaptiveTiming);
        cfg.put("fast_frame_count", cfgFastFrameCount);
        cfg.put("fast_frame_active", cfgFastFrameCount && !fastFrameAutoDisabled);
        cfg.put("protocol_override", cfgProtocolOverride);
        cfg.put("focused_mode", cfgFocusedMode);
        cfg.put("focused_pids", new JSONArray(cfgFocusedPids));
        cfg.put("poll_hz", livePollHz);
        cfg.put("cycle_actual_ms", liveCycleMs);
        cfg.put("pids_per_sec", livePidsPerSec);
        JSONObject ints = new JSONObject();
        for (Map.Entry<String, Integer> e : cfgPidIntervals.entrySet()) ints.put(e.getKey(), e.getValue());
        cfg.put("pid_intervals", ints);
        JSONObject ens = new JSONObject();
        for (Map.Entry<String, Boolean> e : cfgPidEnabled.entrySet()) ens.put(e.getKey(), e.getValue());
        cfg.put("pid_enabled", ens);
        return cfg;
    }

    private void applyConfigJson(JSONObject body) {
        if (body == null) return;
        initDefaultPidConfig();
        if (body.has("cycle_ms")) cfgCycleMinMs = Math.max(0, Math.min(2000, body.optInt("cycle_ms", cfgCycleMinMs)));
        if (body.has("adaptive_timing")) {
            int nt = Math.max(0, Math.min(2, body.optInt("adaptive_timing", cfgAdaptiveTiming)));
            if (nt != cfgAdaptiveTiming) { cfgAdaptiveTiming = nt; pendingElmReapply = true; }
        }
        if (body.has("fast_frame_count")) {
            cfgFastFrameCount = body.optBoolean("fast_frame_count", cfgFastFrameCount);
            if (cfgFastFrameCount) fastFrameAutoDisabled = false;
        }
        if (body.has("protocol_override")) {
            String np = body.optString("protocol_override", "0").trim();
            if (!np.equals(cfgProtocolOverride)) { cfgProtocolOverride = np; pendingProtocolRehunt = true; }
        }
        if (body.has("focused_mode")) cfgFocusedMode = body.optBoolean("focused_mode", cfgFocusedMode);
        JSONArray fp = body.optJSONArray("focused_pids");
        if (fp != null) {
            Set<String> next = ConcurrentHashMap.newKeySet();
            for (int i = 0; i < fp.length(); i++) {
                String s = fp.optString(i, "").trim();
                if (!s.isEmpty()) next.add(s);
            }
            if (!next.isEmpty()) cfgFocusedPids = next;
        }
        JSONObject ints = body.optJSONObject("pid_intervals");
        if (ints != null) {
            JSONArray names = ints.names();
            if (names != null) {
                for (int i = 0; i < names.length(); i++) {
                    String k = names.optString(i, "");
                    if (!k.isEmpty()) cfgPidIntervals.put(k, Math.max(50, Math.min(30000, ints.optInt(k, 500))));
                }
            }
        }
        JSONObject ens = body.optJSONObject("pid_enabled");
        if (ens != null) {
            JSONArray names = ens.names();
            if (names != null) {
                for (int i = 0; i < names.length(); i++) {
                    String k = names.optString(i, "");
                    if (!k.isEmpty()) {
                        boolean en = ens.optBoolean(k, true);
                        cfgPidEnabled.put(k, en);
                        if (en) { pidBackoffUntilMs.remove(k); pidMissCount.put(k, 0); }
                    }
                }
            }
        }
    }

    private void handleClient(Socket client) {
        try (Socket c = client;
             BufferedReader br = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8));
             OutputStream out = c.getOutputStream()) {
            String reqLine = br.readLine();
            if (reqLine == null) return;
            String[] parts = reqLine.split(" ");
            String method = parts.length >= 1 ? parts[0].toUpperCase(Locale.US) : "GET";
            String path = parts.length >= 2 ? parts[1] : "/";

            int contentLen = 0;
            String origin = "";
            boolean internal = false;
            String hline;
            while ((hline = br.readLine()) != null && !hline.isEmpty()) {
                String low = hline.toLowerCase(Locale.US);
                if (low.startsWith("origin:")) origin = hline.substring(7).trim();
                if (low.startsWith(INTERNAL_HEADER + ":")) internal = internalToken.equals(hline.substring(INTERNAL_HEADER.length() + 1).trim());
                if (low.startsWith("content-length:")) {
                    try { contentLen = Integer.parseInt(hline.substring(15).trim()); } catch (Exception ignored) {}
                }
            }
            String reqBody = "";
            if (contentLen > 0 && contentLen < 65536) {
                char[] cbuf = new char[contentLen];
                int got = 0;
                while (got < contentLen) {
                    int n = br.read(cbuf, got, contentLen - got);
                    if (n < 0) break;
                    got += n;
                }
                reqBody = new String(cbuf, 0, got);
            }

            if ("OPTIONS".equals(method)) {
                String opt = "HTTP/1.1 204 No Content\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                out.write(opt.getBytes(StandardCharsets.US_ASCII));
                out.flush();
                return;
            }

            JSONObject resp = new JSONObject();
            boolean changes = path.startsWith("/clear-dtcs") || path.startsWith("/actuate") || path.startsWith("/adapter?")
                    || (path.startsWith("/config") && "POST".equals(method) && !origin.isEmpty())
                    || (path.startsWith("/trips/") && !path.startsWith("/trips/log?"))
                    || path.equals("/adapter") || path.equals("/trigger");
            // Trip logs hold GPS positions: web pages other than the app's own don't get them.
            boolean located = path.startsWith("/trips/log?") || path.startsWith("/trips?id=");
            // Browsers name the page in Origin. Other websites must not read the car at all;
            // "null" is the app's bundled standalone page, and no Origin is the home server.
            if (!origin.isEmpty() && !"null".equals(origin) && !trustedOrigins().contains(origin)) {
                resp.put("ok", false);
                resp.put("error", "Only the app's own page can use the bridge");
            } else if (changes && !("POST".equals(method) && (internal || trustedOrigins().contains(origin)))) {
                resp.put("ok", false);
                resp.put("error", "Only the app's own page can do that");
            } else if (located && !origin.isEmpty() && !trustedOrigins().contains(origin)) {
                resp.put("ok", false);
                resp.put("error", "Only the app's own page can read trip logs");
            } else if (path.equals("/trigger")) {
                String id = new JSONObject(reqBody).optString("id");
                if (id.isEmpty() || id.matches("(bt|ble):[0-9A-Fa-f:]{17}")) {
                    getSharedPreferences("bridge", MODE_PRIVATE).edit().putString("trigger", id.replace("ble:", "bt:")).apply();
                    resp.put("ok", true);
                } else {
                    resp.put("ok", false);
                    resp.put("error", "Unknown device");
                }
            } else if (path.startsWith("/clear-dtcs")) {
                if ("CLEAR".equals(new JSONObject(reqBody).optString("confirm"))) {
                    resp = driverClearDtcs();
                } else {
                    resp.put("ok", false);
                    resp.put("error", "Not confirmed");
                }
            } else if (path.startsWith("/actuate")) {
                resp = driverAction(new JSONObject(reqBody));
            } else if (path.startsWith("/trips/import")) {
                resp.put("added", trips().importTrips(new JSONObject(reqBody).optJSONArray("trips")));
                resp.put("ok", true);
            } else if (path.startsWith("/trips/delete")) {
                resp.put("ok", trips().delete(new JSONObject(reqBody).optString("id")));
            } else if (path.startsWith("/trips/log?")) {
                resp = trips().log(extractQueryParam(path, "id"));
            } else if (path.startsWith("/trips/finish")) {
                trips().finish();
                resp.put("ok", true);
            } else if (path.startsWith("/adapters")) {
                resp = listAdapters("1".equals(extractQueryParam(path, "scan")));
            } else if (path.equals("/adapter")) {
                resp = chooseAdapter(new JSONObject(reqBody));
            } else if (path.startsWith("/monitor")) {
                int ms = 3000;
                try { ms = Math.max(500, Math.min(10000, Integer.parseInt(extractQueryParam(path, "ms")))); } catch (Exception ignored) {}
                resp = monitorCan(ms);
            } else if (path.startsWith("/trips?current=")) {
                resp = trips().currentOnly();
            } else if (path.startsWith("/trips?id=")) {
                resp = trips().detail(extractQueryParam(path, "id"));
            } else if (path.startsWith("/trips")) {
                resp = trips().toJson();
            } else if (path.startsWith("/status")) {
                resp.put("running", running);
                resp.put("connected", btConnected);
                resp.put("adapter", adapterName);
                resp.put("vin", vehicleVin);
                resp.put("protocol_code", protocolCode);
                resp.put("protocol", protocolName);
                resp.put("poll_hz", livePollHz);
                resp.put("cycle_ms", liveCycleMs);
                resp.put("pids_per_sec", livePidsPerSec);
                resp.put("last_error", lastError);
                synchronized (sampleLock) { resp.put("sample_count", samples.size()); }
                resp.put("uptime_s", (System.currentTimeMillis() - startedAtMs) / 1000);
            } else if (path.startsWith("/config")) {
                if ("POST".equals(method) && !reqBody.trim().isEmpty()) {
                    try { applyConfigJson(new JSONObject(reqBody)); } catch (Exception ignored) {}
                }
                resp = buildConfigJson();
                resp.put("ok", true);
            } else if (path.startsWith("/diag")) {
                resp.put("running", running);
                resp.put("connected", btConnected);
                resp.put("adapter", adapterName);
                resp.put("protocol_code", protocolCode);
                resp.put("protocol", protocolName);
                resp.put("supported_pid_mask", String.format(Locale.US, "0x%08X", supportedPidMask));
                resp.put("supported_pid_mask_21", String.format(Locale.US, "0x%08X", supportedPidMask21));
                resp.put("supported_pid_mask_41", String.format(Locale.US, "0x%08X", supportedPidMask41));
                resp.put("last_raw_0100", lastRaw0100);
                resp.put("vin", vehicleVin);
                resp.put("last_error", lastError);
            } else if (path.startsWith("/vehicle")) {
                if (btConnected && vehicleVin.isEmpty()) {
                    try { vehicleVin = parseVinResponse(sendElmCommand("0902", 3000)); } catch (Exception ignored) {}
                }
                resp.put("connected", btConnected);
                resp.put("adapter", adapterName);
                resp.put("vin", vehicleVin);
                resp.put("last_error", lastError);
            } else if (path.startsWith("/snapshot")) {
                resp.put("connected", btConnected);
                resp.put("adapter", adapterName);
                resp.put("vin", vehicleVin);
                resp.put("protocol", protocolName);
                resp.put("poll_hz", livePollHz);
                resp.put("cycle_ms", liveCycleMs);
                resp.put("pids_per_sec", livePidsPerSec);
                resp.put("last_error", lastError);
                resp.put("age_ms", latestTsMs > 0 ? (System.currentTimeMillis() - latestTsMs) : -1);
                resp.put("speed_age_ms", speedReadMs > 0 ? (System.currentTimeMillis() - speedReadMs) : -1);
                JSONObject pids = new JSONObject();
                for (Map.Entry<String, Double> e : latest.entrySet()) {
                    if (!"ts".equals(e.getKey())) pids.put(e.getKey(), e.getValue());
                }
                resp.put("pids", pids);
            } else if (path.startsWith("/series")) {
                int mins = 15;
                int maxPts = 140;
                String pm = extractQueryParam(path, "minutes");
                String pp = extractQueryParam(path, "points");
                if (!pm.isEmpty()) { try { mins = Math.max(0, Math.min(300, Integer.parseInt(pm))); } catch (Exception ignored) {} }
                if (!pp.isEmpty()) { try { maxPts = Math.max(10, Math.min(3000, Integer.parseInt(pp))); } catch (Exception ignored) {} }
                resp = buildSeries(mins, maxPts);
            } else if (path.startsWith("/trends")) {
                int startAgo = 10;
                int endAgo = 0;
                int qm = path.indexOf("minutes=");
                if (qm >= 0) {
                    try { startAgo = Math.max(1, Math.min(300, Integer.parseInt(path.substring(qm + 8).replaceAll("[^0-9].*", "")))); } catch (Exception ignored) {}
                }
                int qs = path.indexOf("start_ago=");
                if (qs >= 0) {
                    try { startAgo = Math.max(1, Math.min(300, Integer.parseInt(path.substring(qs + 10).replaceAll("[^0-9].*", "")))); } catch (Exception ignored) {}
                }
                int qe = path.indexOf("end_ago=");
                if (qe >= 0) {
                    try { endAgo = Math.max(0, Math.min(startAgo - 1, Integer.parseInt(path.substring(qe + 8).replaceAll("[^0-9].*", "")))); } catch (Exception ignored) {}
                }
                resp = buildTrends(startAgo, endAgo);
            } else if (path.startsWith("/drive")) {
                resp = buildDriveSummary();
            } else if (path.startsWith("/module-scan")) {
                resp = scanModule(extractQueryParam(path, "hdr"), extractQueryParam(path, "rax"));
            } else if (path.startsWith("/ford")) {
                resp = fordAction(extractQueryParam(path, "action"), extractQueryParam(path, "hdr"), extractQueryParam(path, "cmds"));
            } else if (path.startsWith("/selftest")) {
                resp = fordSelftest(extractQueryParam(path, "test"));
            } else if (path.startsWith("/write-log")) {
                int wl = 10;
                try { wl = Math.max(1, Math.min(100, Integer.parseInt(extractQueryParam(path, "lines")))); } catch (Exception ignored) {}
                resp = readWriteLog(wl);
            } else if (path.startsWith("/write")) {
                resp = writeCommand(
                        extractQueryParam(path, "cmd"),
                        extractQueryParam(path, "hdr"),
                        extractQueryParam(path, "rax"),
                        extractQueryParam(path, "preset"),
                        extractQueryParam(path, "confirm")
                );
            } else if (path.startsWith("/query")) {
                resp = queryReadOnlyUds(
                        extractQueryParam(path, "hdr"),
                        extractQueryParam(path, "rax"),
                        extractQueryParam(path, "cmd"),
                        extractQueryParam(path, "cea")
                );
                addFormulaValue(resp, extractQueryParam(path, "formula"), extractQueryParam(path, "unit"));
            } else if (path.startsWith("/code-alert")) {
                resp = lastCodeAlert(this);
            } else if (path.startsWith("/dtc-lookup")) {
                resp = lookupDtc(extractQueryParam(path, "code"));
            } else if (path.startsWith("/dtcs")) {
                resp = readAllDtcs();
            } else if (path.startsWith("/readiness")) {
                resp = readReadiness();
            } else if (path.startsWith("/freezeframe")) {
                resp = readFreezeFrame();
            } else {
                resp.put("ok", true);
                resp.put("endpoints", new JSONArray(new String[]{"/status", "/snapshot", "/trends?minutes=10", "/dtcs", "/readiness", "/freezeframe"}));
            }

            byte[] body = resp.toString().getBytes(StandardCharsets.UTF_8);
            String hdr = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: no-store\r\nContent-Length: " + body.length + "\r\nConnection: close\r\n\r\n";
            out.write(hdr.getBytes(StandardCharsets.US_ASCII));
            out.write(body);
            out.flush();
        } catch (Exception ignored) {
        }
    }
}
