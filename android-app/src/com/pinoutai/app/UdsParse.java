package com.pinoutai.app;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Pure parsing helpers for read-only UDS responses seen through an ELM327 (ATH0, ATS0, ATL0). No Android deps. */
public final class UdsParse {
    private UdsParse() {}

    public static final class Dtc {
        public final String code;      // e.g. P0128
        public final String ftb;       // failure type byte, e.g. 00
        public final int status;       // UDS status byte
        Dtc(String code, String ftb, int status) { this.code = code; this.ftb = ftb; this.status = status; }
    }

    /** Collapse an ELM response (single or multi-frame "0:..", "1:.." lines) into one uppercase hex payload string. */
    public static String payloadHex(String raw) {
        if (raw == null) return "";
        String up = raw.toUpperCase(Locale.US);
        if (up.contains("NO DATA") || up.contains("CAN ERROR") || up.contains("UNABLE TO CONNECT") || up.contains("BUS ")
                || up.contains("?") || up.contains("STOPPED")) return "";
        String[] toks = up.trim().split("\\s+");
        boolean multi = false;
        for (String t : toks) if (t.matches("^[0-9A-F]:.*")) { multi = true; break; }
        StringBuilder sb = new StringBuilder();
        for (String t : toks) {
            if (t.isEmpty() || t.equals("SEARCHING...") || t.equals("OK")) continue;
            if (multi) {
                if (t.matches("^[0-9A-F]:[0-9A-F]*$")) sb.append(t.substring(2));
                // a bare 3-hex-digit token before the first "N:" line is the total length: skip
            } else if (t.matches("^[0-9A-F]+$")) {
                sb.append(t);
            }
        }
        return sb.toString();
    }

    public static String dtcCode(int b0, int b1) {
        char[] type = {'P', 'C', 'B', 'U'};
        return "" + type[(b0 >> 6) & 3] + ((b0 >> 4) & 3) + Integer.toHexString(b0 & 0xF).toUpperCase(Locale.US)
                + String.format(Locale.US, "%02X", b1);
    }

    /** Parse a positive reply to 19 02 <mask>: 59 02 <availMask> then 4-byte records. Returns null if not a 5902 reply. */
    public static List<Dtc> parseDtcReport(String payload) {
        if (payload == null) return null;
        int i = payload.indexOf("5902");
        if (i < 0) return null;
        String rest = payload.substring(i + 4);
        if (rest.length() < 2) return new ArrayList<>();
        rest = rest.substring(2); // availability mask
        List<Dtc> out = new ArrayList<>();
        for (int p = 0; p + 8 <= rest.length(); p += 8) {
            int b0 = Integer.parseInt(rest.substring(p, p + 2), 16);
            int b1 = Integer.parseInt(rest.substring(p + 2, p + 4), 16);
            String ftb = rest.substring(p + 4, p + 6);
            int st = Integer.parseInt(rest.substring(p + 6, p + 8), 16);
            if (b0 == 0 && b1 == 0 && ftb.equals("00")) continue;
            out.add(new Dtc(dtcCode(b0, b1), ftb, st));
        }
        return out;
    }

    public static String statusFlags(int st) {
        List<String> f = new ArrayList<>();
        if ((st & 0x08) != 0) f.add("confirmed");
        if ((st & 0x04) != 0) f.add("pending");
        if ((st & 0x01) != 0) f.add("failing now");
        if ((st & 0x80) != 0) f.add("warning lamp");
        if ((st & 0x20) != 0 && (st & 0x08) == 0) f.add("failed since clear");
        return f.isEmpty() ? "stored" : String.join(", ", f);
    }

    /** Negative response: 7F 19 xx -> returns NRC hex, else null. */
    public static String negativeResponse(String payload, String service) {
        if (payload == null) return null;
        int i = payload.indexOf("7F" + service);
        if (i < 0 || payload.length() < i + 6) return null;
        return payload.substring(i + 4, i + 6);
    }

    /** Extract data bytes of a positive 22 reply (62 + DID) as hex, or null. */
    public static String didData(String payload, String did) {
        if (payload == null) return null;
        int i = payload.indexOf("62" + did.toUpperCase(Locale.US));
        if (i < 0) return null;
        return payload.substring(i + 6);
    }

    public static String printableAscii(String hex) {
        if (hex == null || hex.length() < 2) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i + 1 < hex.length(); i += 2) {
            int c = Integer.parseInt(hex.substring(i, i + 2), 16);
            if (c == 0) continue;
            if (c < 32 || c > 126) return "";
            sb.append((char) c);
        }
        return sb.toString().trim();
    }
}
