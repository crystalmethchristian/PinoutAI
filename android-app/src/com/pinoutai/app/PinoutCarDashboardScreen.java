package com.pinoutai.app;

import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;

import androidx.annotation.NonNull;
import androidx.car.app.CarContext;
import androidx.car.app.CarToast;
import androidx.car.app.Screen;
import androidx.car.app.model.Action;
import androidx.car.app.model.ActionStrip;
import androidx.car.app.model.CarColor;
import androidx.car.app.model.ItemList;
import androidx.car.app.model.ListTemplate;
import androidx.car.app.model.Pane;
import androidx.car.app.model.PaneTemplate;
import androidx.car.app.model.Row;
import androidx.car.app.model.Template;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Android Auto Live Cockpit & OBD-II Diagnostic Screen for PinoutAI.
 * Polls PinoutCoreService (127.0.0.1:8766) every 2.5s and updates car templates in real time.
 */
public class PinoutCarDashboardScreen extends Screen implements DefaultLifecycleObserver {
    private static final String OBD_BASE = "http://127.0.0.1:8766";
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService bg = Executors.newSingleThreadExecutor();
    private TextToSpeech carTts;

    private volatile boolean running = false;
    private volatile boolean obdConnected = false;
    private volatile String adapterName = "Not Connected";
    private volatile String vehicleLine = "Tap Connect OBD to pair vLinker MC+";
    private volatile String engineLine = "RPM: —   ·   Coolant: —   ·   Load: —";
    private volatile String elecLine = "Battery: —   ·   LTFT B1: —   ·   Speed: —";
    private volatile String dtcSummary = "No Active Fault Codes";
    private volatile List<String> activeDtcItems = new ArrayList<>();

    private final Runnable pollTask = new Runnable() {
        @Override
        public void run() {
            if (!running) return;
            fetchTelemetryAsync();
            mainHandler.postDelayed(this, 2500);
        }
    };

    public PinoutCarDashboardScreen(@NonNull CarContext carContext) {
        super(carContext);
        getLifecycle().addObserver(this);
        carTts = new TextToSpeech(carContext, status -> {
            if (status == TextToSpeech.SUCCESS) {
                carTts.setLanguage(Locale.US);
            }
        });
    }

    @Override
    public void onStart(@NonNull LifecycleOwner owner) {
        running = true;
        mainHandler.removeCallbacks(pollTask);
        mainHandler.post(pollTask);
    }

    @Override
    public void onStop(@NonNull LifecycleOwner owner) {
        running = false;
        mainHandler.removeCallbacks(pollTask);
    }

    @Override
    public void onDestroy(@NonNull LifecycleOwner owner) {
        running = false;
        mainHandler.removeCallbacks(pollTask);
        bg.shutdownNow();
        try {
            if (carTts != null) {
                carTts.stop();
                carTts.shutdown();
            }
        } catch (Exception ignored) {}
    }

    private String httpGet(String urlStr) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setConnectTimeout(1500);
            conn.setReadTimeout(2500);
            if (conn.getResponseCode() != 200) return null;
            try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
                return sb.toString();
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void fetchTelemetryAsync() {
        bg.execute(() -> {
            String stRaw = httpGet(OBD_BASE + "/status");
            String snapRaw = httpGet(OBD_BASE + "/snapshot");
            boolean conn = false;
            String adp = "Not Connected";
            String proto = "";
            String vin = "";
            try {
                if (stRaw != null) {
                    JSONObject st = new JSONObject(stRaw);
                    conn = st.optBoolean("connected", false);
                    adp = st.optString("adapter", conn ? "vLinker MC+" : "Not Connected");
                    proto = st.optString("protocol", "");
                    vin = st.optString("vin", "");
                }
            } catch (Exception ignored) {}

            obdConnected = conn;
            adapterName = adp.isEmpty() ? (conn ? "OBD Connected" : "Not Connected") : adp;
            if (conn) {
                StringBuilder vl = new StringBuilder(adapterName);
                if (!proto.isEmpty()) vl.append(" · ").append(proto);
                if (!vin.isEmpty()) vl.append(" · ").append(vin);
                vehicleLine = vl.toString();
            } else {
                vehicleLine = "Standby — tap Connect OBD below";
            }

            try {
                if (snapRaw != null) {
                    JSONObject sn = new JSONObject(snapRaw);
                    String rpm = sn.has("rpm") && !sn.isNull("rpm") ? String.valueOf(Math.round(sn.optDouble("rpm"))) : "—";
                    String cool = sn.has("coolant_f") && !sn.isNull("coolant_f") ? Math.round(sn.optDouble("coolant_f")) + "°F" : "—";
                    String load = sn.has("boost_psi") && !sn.isNull("boost_psi") && sn.optDouble("boost_psi") >= 0.8
                            ? String.format(Locale.US, "+%.1f psi", sn.optDouble("boost_psi"))
                            : (sn.has("load_pct") && !sn.isNull("load_pct") ? Math.round(sn.optDouble("load_pct")) + "%" : "—");
                    String volt = sn.has("voltage_v") && !sn.isNull("voltage_v") ? String.format(Locale.US, "%.1fV", sn.optDouble("voltage_v")) : "—";
                    String ltft = sn.has("ltft_b1_pct") && !sn.isNull("ltft_b1_pct") ? String.format(Locale.US, "%+.1f%%", sn.optDouble("ltft_b1_pct")) : "—";
                    String spd = sn.has("speed_mph") && !sn.isNull("speed_mph") ? Math.round(sn.optDouble("speed_mph")) + " MPH" : "—";
                    String mpg = sn.has("est_mpg") && !sn.isNull("est_mpg") && sn.optDouble("est_mpg") > 0.5
                            ? String.format(Locale.US, "%.1f MPG", sn.optDouble("est_mpg")) : "—";

                    engineLine = "RPM: " + rpm + "   ·   Coolant: " + cool + "   ·   Load: " + load;
                    elecLine = "Volts: " + volt + "   ·   LTFT: " + ltft + "   ·   " + mpg + "   ·   " + spd;

                    JSONArray dtcs = sn.optJSONArray("active_dtcs");
                    if (dtcs != null && dtcs.length() > 0) {
                        List<String> list = new ArrayList<>();
                        StringBuilder sb = new StringBuilder();
                        for (int i = 0; i < dtcs.length(); i++) {
                            String code = dtcs.optString(i, "");
                            if (!code.isEmpty()) {
                                if (sb.length() > 0) sb.append(", ");
                                sb.append(code);
                                list.add(lookupDtcLine(code));
                            }
                        }
                        activeDtcItems = list;
                        dtcSummary = dtcs.length() + " Active Code" + (dtcs.length() == 1 ? ": " : "s: ") + sb;
                    } else {
                        activeDtcItems = new ArrayList<>();
                        dtcSummary = conn ? "All Clear — No Active DTCs" : "Connect OBD to scan fault codes";
                    }
                }
            } catch (Exception ignored) {}

            mainHandler.post(this::invalidate);
        });
    }

    private String lookupDtcLine(String code) {
        String raw = httpGet(OBD_BASE + "/dtc-lookup?code=" + code);
        try {
            if (raw != null) {
                JSONObject o = new JSONObject(raw);
                JSONArray arr = o.optJSONArray("entries");
                if (arr != null && arr.length() > 0) {
                    String desc = arr.getJSONObject(0).optString("description", "");
                    if (!desc.isEmpty()) return code + " — " + desc;
                }
            }
        } catch (Exception ignored) {}
        return code + " — Active Diagnostic Trouble Code";
    }

    private void startObdBridge() {
        try {
            PinoutCoreService.startEngine(getCarContext());
            CarToast.makeText(getCarContext(), "Connecting to OBD adapter…", CarToast.LENGTH_SHORT).show();
            mainHandler.postDelayed(this::fetchTelemetryAsync, 1500);
        } catch (Exception e) {
            CarToast.makeText(getCarContext(), "OBD start error", CarToast.LENGTH_SHORT).show();
        }
    }

    private void speakHealthSummary() {
        String speech;
        if (!obdConnected) {
            speech = "Pinout A I is in standby. Tap Connect O B D to link your vLinker adapter.";
        } else {
            speech = "Pinout A I telemetry report. "
                    + engineLine.replace("·", ",").replace("—", "unavailable") + ". "
                    + elecLine.replace("·", ",").replace("—", "unavailable") + ". "
                    + dtcSummary + ".";
        }
        if (carTts != null) {
            carTts.speak(speech, TextToSpeech.QUEUE_FLUSH, null, "aa_" + System.currentTimeMillis());
        }
        CarToast.makeText(getCarContext(), "Speaking health readout…", CarToast.LENGTH_SHORT).show();
    }

    @NonNull
    @Override
    public Template onGetTemplate() {
        Pane.Builder pane = new Pane.Builder();

        pane.addRow(new Row.Builder()
                .setTitle("Vehicle Link")
                .addText(vehicleLine)
                .build());
        pane.addRow(new Row.Builder()
                .setTitle("Engine & Thermal")
                .addText(engineLine)
                .build());
        pane.addRow(new Row.Builder()
                .setTitle("Electrical & Fuel")
                .addText(elecLine)
                .build());
        pane.addRow(new Row.Builder()
                .setTitle("Diagnostics")
                .addText(dtcSummary)
                .build());

        pane.addAction(new Action.Builder()
                .setTitle(obdConnected ? "Refresh OBD" : "Connect OBD")
                .setBackgroundColor(CarColor.PRIMARY)
                .setOnClickListener(() -> {
                    if (obdConnected) fetchTelemetryAsync();
                    else startObdBridge();
                })
                .build());

        pane.addAction(new Action.Builder()
                .setTitle("Voice Report")
                .setOnClickListener(this::speakHealthSummary)
                .build());

        ActionStrip strip = new ActionStrip.Builder()
                .addAction(new Action.Builder()
                        .setTitle("DTC Codes")
                        .setOnClickListener(() -> getScreenManager().push(new PinoutCarDtcScreen(getCarContext(), activeDtcItems)))
                        .build())
                .build();

        return new PaneTemplate.Builder(pane.build())
                .setTitle("PinoutAI · Live OBD Cockpit")
                .setHeaderAction(Action.APP_ICON)
                .setActionStrip(strip)
                .build();
    }

    /** Secondary Android Auto Screen showing detailed active DTCs from bundled PinOut SQLite DB. */
    private static class PinoutCarDtcScreen extends Screen {
        private final List<String> dtcLines;

        PinoutCarDtcScreen(@NonNull CarContext carContext, List<String> lines) {
            super(carContext);
            this.dtcLines = lines == null ? new ArrayList<>() : new ArrayList<>(lines);
        }

        @NonNull
        @Override
        public Template onGetTemplate() {
            ItemList.Builder list = new ItemList.Builder();
            if (dtcLines.isEmpty()) {
                list.addItem(new Row.Builder()
                        .setTitle("No Active Fault Codes")
                        .addText("Engine & powertrain controllers report all clear.")
                        .build());
            } else {
                for (String line : dtcLines) {
                    int sep = line.indexOf(" — ");
                    String code = sep > 0 ? line.substring(0, sep) : line;
                    String desc = sep > 0 ? line.substring(sep + 3) : "Active diagnostic code";
                    list.addItem(new Row.Builder()
                            .setTitle(code)
                            .addText(desc)
                            .build());
                }
            }
            return new ListTemplate.Builder()
                    .setSingleList(list.build())
                    .setTitle("Active Fault Codes (DTC)")
                    .setHeaderAction(Action.BACK)
                    .build();
        }
    }
}
