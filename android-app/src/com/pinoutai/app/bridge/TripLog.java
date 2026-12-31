package com.pinoutai.app.bridge;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * Records trips on the phone. A trip starts when the engine runs, ends after it
 * has been off for GAP_MS (or the bridge is stopped), and is kept if the car
 * actually went somewhere. Has no Android dependencies so it can be tested on
 * a desktop JVM.
 */
public final class TripLog {
    private static final long GAP_MS = 5 * 60_000L;
    private static final long MAX_STEP_MS = 10_000L;
    private static final long SAVE_EVERY_MS = 10_000L;
    private static final double MIN_MILES = 0.2;
    /** Per-vehicle fuel calibration {liters, volumetric efficiency, constant, multiplier}, keyed by VIN; set by the user's page. */
    private static volatile Map<String, double[]> PROFILES = new java.util.HashMap<>();

    /** json = {"<VIN>": {"liters":1.7,"ve":0.85,"constant":6895,"multiplier":1.9}, ...} */
    public static void setProfiles(String json) {
        Map<String, double[]> m = new java.util.HashMap<>();
        try {
            JSONObject o = new JSONObject(json == null || json.isEmpty() ? "{}" : json);
            java.util.Iterator<String> it = o.keys();
            while (it.hasNext()) {
                String vin = it.next();
                JSONObject p = o.optJSONObject(vin);
                if (p == null) continue;
                m.put(vin, new double[]{p.optDouble("liters", 0), p.optDouble("ve", 0.85), p.optDouble("constant", 6895), p.optDouble("multiplier", 1)});
            }
        } catch (Exception ignored) {}
        PROFILES = m;
    }

    private final File tripsFile;
    private final File currentFile;
    private JSONArray trips;
    private JSONObject current;
    private long lastStepMs = 0;
    private long lastSaveMs = 0;
    private long lastRowMs = 0;
    private double fixLat, fixLon;
    private long fixAt = 0;
    private final File logDir;
    private static final int KEEP_LOGS = 200;
    static final String[] LOG_COLUMNS = {"rpm", "speed_mph", "load_pct", "throttle_pct", "map_kpa", "maf_gps",
            "coolant_f", "iat_f", "stft_b1_pct", "stft_b2_pct", "ltft_b1_pct", "ltft_b2_pct",
            "o2_b1s1_v", "o2_b2s1_v", "o2_b1s2_v", "o2_b2s2_v", "voltage_v", "fuel_level_pct"};
    private long speedAt = 0;
    private double speedWas = 0;
    private static final long TRACK_EVERY_MS = 10_000L;
    private static final double HARD_ACCEL_MPH_S = 6.0;
    private static final double HARD_BRAKE_MPH_S = 7.0;

    TripLog(File dir) {
        tripsFile = new File(dir, "trips.json");
        currentFile = new File(dir, "trip_current.json");
        logDir = new File(dir, "logs");
        logDir.mkdirs();
        String saved = read(tripsFile);
        try {
            trips = saved.isEmpty() ? new JSONArray() : new JSONArray(saved);
        } catch (Exception e) {
            // Keep the damaged file for recovery instead of writing over it.
            tripsFile.renameTo(new File(dir, "trips.damaged." + System.currentTimeMillis() + ".json"));
            trips = new JSONArray();
        }
        try {
            String s = read(currentFile);
            if (!s.isEmpty()) current = new JSONObject(s);
        } catch (Exception ignored) {
            current = null;
        }
    }

    /**
     * One polling cycle. rpmFresh / speedFresh say whether those readings were
     * answered recently; old values linger in the snapshot after key-off.
     */
    synchronized void sample(long now, Map<String, Double> s, String vin, boolean rpmFresh, boolean speedFresh, long speedMs) {
        expire(now);
        Double rpm = s.get("rpm");
        if (!rpmFresh || rpm == null || rpm < 300) {
            lastStepMs = 0;
            speedAt = 0;
            return;
        }
        try {
            if (current == null) {
                current = new JSONObject();
                current.put("id", "trip-" + now);
                current.put("start", now);
                current.put("end", now);
                current.put("miles", 0.0);
                current.put("gallons", 0.0);
                current.put("fuel_miles", 0.0);
                current.put("idle_s", 0.0);
                current.put("max_mph", 0.0);
                current.put("max_rpm", 0.0);
                current.put("max_coolant_f", 0.0);
                current.put("vin", vin);
                current.put("hard_accel", 0);
                current.put("hard_brake", 0);
                current.put("track", new JSONArray());
                lastStepMs = 0;
                speedAt = 0;
            }
            if (current.optString("vin").isEmpty()) current.put("vin", vin);
            long dt = lastStepMs > 0 ? now - lastStepMs : 0;
            lastStepMs = now;
            current.put("end", now);
            current.put("max_rpm", Math.max(current.optDouble("max_rpm"), rpm));
            Double coolant = s.get("coolant_f");
            if (coolant != null) current.put("max_coolant_f", Math.max(current.optDouble("max_coolant_f"), coolant));
            Double mph = s.get("speed_mph");
            if (speedFresh && mph != null) {
                countHardDriving(mph, speedMs);
                current.put("max_mph", Math.max(current.optDouble("max_mph"), mph));
                if (dt > 0 && dt <= MAX_STEP_MS) {
                    double hours = dt / 3_600_000.0;
                    double miles = mph * hours;
                    current.put("miles", current.optDouble("miles") + miles);
                    if (mph < 1) current.put("idle_s", current.optDouble("idle_s") + dt / 1000.0);
                    Double gph = gallonsPerHour(s, current.optString("vin"));
                    if (gph != null) {
                        current.put("gallons", current.optDouble("gallons") + gph * hours);
                        current.put("fuel_miles", current.optDouble("fuel_miles") + miles);
                    }
                }
            }
            JSONArray track = current.optJSONArray("track");
            if (track == null) current.put("track", track = new JSONArray());
            long at = (now - current.optLong("start")) / 1000;
            if (speedFresh && mph != null && (track.length() == 0
                    || at - track.getJSONArray(track.length() - 1).getLong(0) >= TRACK_EVERY_MS / 1000)) {
                track.put(new JSONArray().put(at).put(Math.round(mph)));
            }
            if (now - lastRowMs >= 900) {
                lastRowMs = now;
                logRow(current, now, s);
            }
            if (now - lastSaveMs >= SAVE_EVERY_MS) {
                lastSaveMs = now;
                write(currentFile, current.toString());
            }
        } catch (Exception ignored) {
        }
    }

    /** Compares speed answers about a second or more apart; closer ones are too noisy. */
    private void countHardDriving(double mph, long at) throws org.json.JSONException {
        if (speedAt == 0 || at - speedAt > MAX_STEP_MS) {
            speedAt = at;
            speedWas = mph;
            return;
        }
        if (at - speedAt < 900) return;
        double rate = (mph - speedWas) / ((at - speedAt) / 1000.0);
        if (rate >= HARD_ACCEL_MPH_S) current.put("hard_accel", current.optInt("hard_accel") + 1);
        if (rate <= -HARD_BRAKE_MPH_S) current.put("hard_brake", current.optInt("hard_brake") + 1);
        speedAt = at;
        speedWas = mph;
    }

    /** Uses the vehicle's saved fuel calibration when one exists (speed-density estimate), else the ECU fuel rate. */
    static Double gallonsPerHour(Map<String, Double> s, String vin) {
        Double map = s.get("map_kpa");
        Double rpm = s.get("rpm");
        double[] pr = vin == null ? null : PROFILES.get(vin);
        if (pr != null && pr[0] > 0 && map != null && rpm != null) {
            Double iatF = s.get("iat_f");
            double iatK = iatF != null ? (iatF - 32) * 5 / 9 + 273.15 : 300;
            double maf = rpm * map * pr[0] * pr[1] / (120 * iatK);
            Double st = s.get("stft_b1_pct");
            Double lt = s.get("ltft_b1_pct");
            double trim = 1 + ((st != null ? st : 0) + (lt != null ? lt : 0)) / 100;
            return maf * 3600 / pr[2] * Math.max(0.05, trim) / pr[3];
        }
        return s.get("fuel_gph");
    }

    /** Ends the trip in progress if the engine has been off long enough. */
    synchronized void expire(long now) {
        if (current != null && now - current.optLong("end") > GAP_MS) finish();
    }

    synchronized void finish() {
        if (current == null) return;
        if (current.optDouble("miles") >= MIN_MILES) {
            trips.put(current);
            write(tripsFile, trips.toString());
            pruneLogs();
        } else {
            logFile(current.optString("id")).delete();
        }
        current = null;
        lastStepMs = 0;
        currentFile.delete();
    }

    synchronized boolean recording() {
        return current != null;
    }

    /** Latest GPS position; rows written within a few seconds of it carry it. */
    synchronized void setFix(double lat, double lon, long at) {
        fixLat = lat;
        fixLon = lon;
        fixAt = at;
    }

    private File logFile(String id) {
        return new File(logDir, id.replaceAll("[^A-Za-z0-9_-]", "") + ".csv");
    }

    /** One line a second of everything the car is reporting, for playback and the drive logs. */
    private void logRow(JSONObject trip, long now, Map<String, Double> s) {
        File f = logFile(trip.optString("id"));
        StringBuilder row = new StringBuilder();
        if (!f.exists()) {
            row.append("seconds");
            for (String key : LOG_COLUMNS) row.append(',').append(key);
            row.append(",fuel_gph,lat,lon\n");
        }
        row.append((now - trip.optLong("start")) / 1000);
        for (String key : LOG_COLUMNS) {
            row.append(',');
            Double v = s.get(key);
            if (v != null) {
                double mult = key.startsWith("o2_") ? 100.0 : 10.0; // O2 volts carry two decimals
                row.append(Math.round(v * mult) / mult);
            }
        }
        row.append(',');
        Double gph = gallonsPerHour(s, trip.optString("vin"));
        if (gph != null) row.append(Math.round(gph * 1000) / 1000.0);
        boolean located = fixAt > 0 && Math.abs(now - fixAt) <= 5_000L;
        row.append(',');
        if (located) row.append(Math.round(fixLat * 1_000_000) / 1_000_000.0);
        row.append(',');
        if (located) row.append(Math.round(fixLon * 1_000_000) / 1_000_000.0);
        row.append('\n');
        try (FileOutputStream out = new FileOutputStream(f, true)) {
            out.write(com.pinoutai.app.LogCrypt.encodeText(row.toString()).getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {
        }
    }

    private void pruneLogs() {
        File[] files = logDir.listFiles();
        if (files == null || files.length <= KEEP_LOGS) return;
        java.util.Arrays.sort(files, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (int i = 0; i < files.length - KEEP_LOGS; i++) files[i].delete();
    }

    synchronized JSONObject log(String id) throws Exception {
        String csv = read(logFile(id));
        JSONObject out = new JSONObject();
        out.put("ok", !csv.isEmpty());
        out.put("id", id);
        out.put("csv", csv);
        return out;
    }

    synchronized JSONObject toJson() throws Exception {
        JSONObject out = new JSONObject();
        out.put("ok", true);
        if (current != null) out.put("current", summary(current));
        JSONArray list = new JSONArray();
        for (int i = 0; i < trips.length(); i++) list.put(summary(trips.getJSONObject(i)));
        out.put("trips", list);
        return out;
    }

    private static JSONObject summary(JSONObject trip) throws Exception {
        JSONObject copy = new JSONObject(trip.toString());
        copy.remove("track");
        return copy;
    }

    synchronized JSONObject currentOnly() throws Exception {
        JSONObject out = new JSONObject();
        out.put("ok", true);
        if (current != null) out.put("current", summary(current));
        return out;
    }

    synchronized JSONObject detail(String id) throws Exception {
        JSONObject out = new JSONObject();
        JSONObject found = null;
        if (current != null && current.optString("id").equals(id)) found = current;
        int i = indexOf(id);
        if (found == null && i >= 0) found = trips.getJSONObject(i);
        out.put("ok", found != null);
        if (found != null) out.put("trip", new JSONObject(found.toString()));
        return out;
    }

    /** Adds finished trips from elsewhere (PinOut's history); ids already present are skipped. */
    synchronized int importTrips(JSONArray incoming) {
        int added = 0;
        for (int i = 0; incoming != null && i < incoming.length(); i++) {
            JSONObject t = incoming.optJSONObject(i);
            if (t == null || t.optString("id").isEmpty() || indexOf(t.optString("id")) >= 0) continue;
            trips.put(t);
            added++;
        }
        if (added > 0) write(tripsFile, trips.toString());
        return added;
    }

    /** Hides a trip. The record stays, so a later import cannot bring it back. */
    synchronized boolean delete(String id) {
        int i = indexOf(id);
        if (i < 0) return false;
        try {
            trips.getJSONObject(i).put("deleted", true);
        } catch (Exception e) {
            return false;
        }
        write(tripsFile, trips.toString());
        return true;
    }

    private int indexOf(String id) {
        for (int i = 0; i < trips.length(); i++) {
            JSONObject t = trips.optJSONObject(i);
            if (t != null && t.optString("id").equals(id)) return i;
        }
        return -1;
    }

    private static String read(File f) {
        if (!f.isFile()) return "";
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[(int) f.length()];
            int got = 0;
            while (got < buf.length) {
                int n = in.read(buf, got, buf.length - got);
                if (n < 0) break;
                got += n;
            }
            return com.pinoutai.app.LogCrypt.decodeText(new String(buf, 0, got, StandardCharsets.UTF_8));
        } catch (Exception e) {
            return "";
        }
    }

    private static void write(File f, String text) {
        File tmp = new File(f.getPath() + ".tmp");
        try (FileOutputStream out = new FileOutputStream(tmp)) {
            out.write(com.pinoutai.app.LogCrypt.encodeText(text).getBytes(StandardCharsets.UTF_8));
            out.getFD().sync();
        } catch (Exception e) {
            return;
        }
        tmp.renameTo(f);
    }
}
