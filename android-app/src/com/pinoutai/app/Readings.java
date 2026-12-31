package com.pinoutai.app;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Decoding and housekeeping with no Android dependencies, so it can be tested. */
public final class Readings {
    private Readings() {}

    /**
     * How often to ask for a reading. With the screen off nobody is watching the gauges:
     * fast readings (trip logging) go to 1 s, slower ones to 10 s or 30 s.
     */
    static int effectiveInterval(int configured, boolean screenOn) {
        if (screenOn) return configured;
        if (configured < 1000) return 1000;
        return configured < 10_000 ? 10_000 : Math.max(configured, 30_000);
    }

    /** Result of reading stored, pending or permanent codes. */
    static final class Codes {
        final List<String> codes = new ArrayList<>();
        /** False when the car's computer sent nothing we could recognise. */
        boolean answered = false;
    }

    /**
     * Decodes a Mode 03 / 07 / 0A reply (headers off, spaces off) with line breaks kept.
     * Older buses send one "43" + three code slots per line; CAN sends "43", a count,
     * then the codes, splitting long replies into numbered lines.
     */
    static Codes decodeDtcs(String raw, String prefix, boolean can) {
        Codes out = new Codes();
        if (raw == null) return out;
        List<String> messages = new ArrayList<>();
        StringBuilder multi = new StringBuilder();
        for (String line : raw.toUpperCase(Locale.US).split("[\\r\\n]+")) {
            String t = line.replace(" ", "").trim();
            if (t.matches("[0-9A-F]{3}")) continue; // length header of a split CAN reply
            if (t.matches("[0-9A-F]:[0-9A-F]+")) multi.append(t.substring(2));
            else if (t.startsWith(prefix) && t.matches("[0-9A-F]+")) messages.add(t);
        }
        if (multi.length() > 0) messages.add(multi.toString());
        for (String m : messages) {
            if (!m.startsWith(prefix)) continue;
            out.answered = true;
            String data = m.substring(prefix.length());
            if (can) {
                if (data.length() < 2) continue;
                int count = Integer.parseInt(data.substring(0, 2), 16);
                data = data.substring(2, Math.min(data.length(), 2 + count * 4));
            }
            for (int i = 0; i + 3 < data.length(); i += 4) {
                String code = codeName(data.substring(i, i + 4));
                if (code != null && !out.codes.contains(code)) out.codes.add(code);
            }
        }
        return out;
    }

    /**
     * One reply as a single hex string. Long CAN replies come as a length line ("014")
     * followed by numbered lines ("0:..", "1:.."); neither the length nor the numbers are data.
     */
    public static String joinReply(String raw) {
        StringBuilder joined = new StringBuilder();
        int expected = 0;
        for (String line : (raw == null ? "" : raw.toUpperCase(Locale.US)).split("[\\r\\n]+")) {
            String t = line.replace(" ", "").trim();
            if (t.matches("[0-9A-F]{3}")) expected = Integer.parseInt(t, 16);
            else joined.append(t.replaceFirst("^[0-9A-F]:", "").replaceAll("[^0-9A-F]", ""));
        }
        return expected > 0 && joined.length() > expected * 2 ? joined.substring(0, expected * 2) : joined.toString();
    }

    // ---------- replies to the few commands that change something ----------

    /** Does the reply to "supported tests" (service 08, TID 00) list test 01, the EVAP seal? */
    static boolean evapSupported(String raw, boolean can) {
        String hex = joinReply(raw);
        int at = hex.indexOf("4800");
        if (at < 0) return false;
        String data = hex.substring(at + 4);
        // Older buses may put one filler byte before the support bits.
        if (!can && data.length() >= 10) data = data.substring(2);
        return data.length() >= 2 && (Integer.parseInt(data.substring(0, 2), 16) & 0x80) != 0;
    }

    /** Null when the car accepted the EVAP seal request, else what to tell the driver. */
    static String evapProblem(String raw) {
        String hex = joinReply(raw);
        if (hex.contains("7F0822")) return "The car says conditions aren't right. Try with the key on and the engine off.";
        if (hex.contains("7F08")) return "The car refused the request.";
        return hex.contains("4801") ? null : "The car did not answer the request.";
    }

    /** Null when a module confirmed it cleared its codes (UDS service 14), else why not. */
    static String moduleClearProblem(String raw) {
        String hex = joinReply(raw);
        if (hex.startsWith("54") || hex.endsWith("54")) return null;
        int at = hex.indexOf("7F14");
        if (at >= 0) {
            String why = hex.length() >= at + 6 ? hex.substring(at + 4, at + 6) : "";
            if ("22".equals(why)) return "The module says conditions aren't right. Key on, engine off, then try again.";
            if ("33".equals(why)) return "The module is locked and needs the maker's own tool.";
            if ("11".equals(why) || "7F".equals(why)) return "This module doesn't support clearing this way.";
            return "The module refused (reason " + why + ").";
        }
        return "The module did not answer.";
    }

    private static String codeName(String hex) {
        if ("0000".equals(hex)) return null;
        int first = Integer.parseInt(hex.substring(0, 1), 16);
        return "" + "PCBU".charAt((first >> 2) & 3) + (first & 3) + hex.substring(1);
    }

    /**
     * Removes readings the car has stopped answering, so key-off doesn't leave the
     * last speed and RPM frozen on screen and in the logs. okMs holds the last good
     * answer per polled reading; intervals how often each one is asked.
     */
    static void dropStale(Map<String, Double> snap, Map<String, Long> okMs,
                          Map<String, Integer> intervals, long now) {
        for (Map.Entry<String, Long> e : okMs.entrySet()) {
            String key = e.getKey();
            Integer every = intervals.get(key);
            long limit = Math.max(12_000L, 3L * (every != null ? every : 500) + 5_000L);
            if (now - e.getValue() <= limit) continue;
            snap.remove(key);
            switch (key) {
                case "rpm": remove(snap, "fuel_gph", "est_mpg"); break;
                case "speed_mph": remove(snap, "speed_kmh", "est_mpg"); break;
                case "map_kpa": remove(snap, "boost_psi"); break;
                case "maf_gps": remove(snap, "fuel_gph", "est_mpg"); break;
                case "coolant_f": remove(snap, "coolant_c"); break;
                case "oil_temp_f": remove(snap, "oil_temp_c"); break;
                case "fuel_rail_psi": remove(snap, "fuel_rail_kpa"); break;
                case "mil_on": remove(snap, "dtc_count"); break;
                default: break;
            }
        }
    }

    private static void remove(Map<String, Double> snap, String... keys) {
        for (String k : keys) snap.remove(k);
    }
}
