package com.pinoutai.app;

import org.json.JSONObject;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Offline ISO-TP VIN WMI/Model-Year Decoder + PinOut Bit-Field & Arithmetic Formula Evaluator.
 * Enables 100% phone-only vehicle identification and Mode 21/22 manufacturer signal decoding.
 */
public final class PinoutFormulaEval {
    private static final Map<String, String> WMI_MAKES = new HashMap<>();
    static {
        String[][] pairs = {
            {"1FA","Ford"},{"1FB","Ford"},{"1FC","Ford"},{"1FD","Ford"},{"1FM","Ford"},{"1FT","Ford"},{"2FM","Ford"},{"3FA","Ford"},{"3FT","Ford"},
            {"1LN","Lincoln"},{"2LM","Lincoln"},{"3LN","Lincoln"},{"5LM","Lincoln"},
            {"1ME","Mercury"},{"2ME","Mercury"},
            {"1G1","Chevrolet"},{"1GC","Chevrolet"},{"1GN","Chevrolet"},{"2G1","Chevrolet"},{"3GC","Chevrolet"},{"3GN","Chevrolet"},
            {"1GT","GMC"},{"1GK","GMC"},{"2GT","GMC"},{"3GT","GMC"},
            {"1G4","Buick"},{"1G6","Cadillac"},{"1GY","Cadillac"},{"1G2","Pontiac"},{"1G8","Saturn"},
            {"1C3","Chrysler"},{"2C3","Chrysler"},{"1C4","Jeep"},{"1J4","Jeep"},{"1J8","Jeep"},{"1D4","Dodge"},{"1D7","Dodge"},{"2B3","Dodge"},{"2C4","Chrysler"},{"1C6","RAM"},{"3C6","RAM"},
            {"1HG","Honda"},{"2HG","Honda"},{"5FN","Honda"},{"5J6","Honda"},{"JHM","Honda"},{"SHH","Honda"},{"19U","Acura"},{"JH4","Acura"},
            {"1NX","Toyota"},{"2T1","Toyota"},{"4T1","Toyota"},{"5TD","Toyota"},{"5TF","Toyota"},{"JTD","Toyota"},{"JTE","Toyota"},{"JTM","Toyota"},{"JTN","Toyota"},{"JTJ","Lexus"},{"JTH","Lexus"},
            {"1N4","Nissan"},{"1N6","Nissan"},{"3N1","Nissan"},{"5N1","Nissan"},{"JN1","Nissan"},{"JN8","Nissan"},{"JNK","Infiniti"},
            {"JF1","Subaru"},{"JF2","Subaru"},{"4S3","Subaru"},{"4S4","Subaru"},
            {"JM1","Mazda"},{"JM3","Mazda"},{"3MZ","Mazda"},
            {"WBA","BMW"},{"WBS","BMW"},{"WBY","BMW"},{"4US","BMW"},{"5UX","BMW"},{"WMW","MINI"},
            {"WDB","Mercedes-Benz"},{"WDD","Mercedes-Benz"},{"WDC","Mercedes-Benz"},{"4JG","Mercedes-Benz"},{"W1K","Mercedes-Benz"},{"W1N","Mercedes-Benz"},
            {"WAU","Audi"},{"WA1","Audi"},{"WVW","Volkswagen"},{"3VW","Volkswagen"},{"1VW","Volkswagen"},
            {"WP0","Porsche"},{"WP1","Porsche"},
            {"KM8","Hyundai"},{"KMH","Hyundai"},{"5NP","Hyundai"},{"KNA","Kia"},{"KND","Kia"},{"5XX","Kia"},{"5XY","Kia"},
            {"YV1","Volvo"},{"YV4","Volvo"},{"SAJ","Jaguar"},{"SAL","Land Rover"},{"SCA","Rolls-Royce"},{"ZFF","Ferrari"},{"ZAM","Maserati"},
            {"5YJ","Tesla"},{"7SA","Tesla"},{"7PD","Rivian"},{"50E","Lucid"}
        };
        for (String[] p : pairs) WMI_MAKES.put(p[0], p[1]);
    }

    public static JSONObject decodeVin(String vin) {
        JSONObject out = new JSONObject();
        try {
            if (vin == null) return out;
            String v = vin.trim().toUpperCase(Locale.US).replaceAll("[^A-Z0-9]", "");
            if (v.length() != 17) return out;
            out.put("vin", v);
            String wmi = v.substring(0, 3);
            String make = WMI_MAKES.get(wmi);
            if (make == null) {
                String w2 = v.substring(0, 2);
                if ("JT".equals(w2)) make = "Toyota";
                else if ("WB".equals(w2)) make = "BMW";
                else if ("WD".equals(w2) || "W1".equals(w2)) make = "Mercedes-Benz";
                else if ("WV".equals(w2)) make = "Volkswagen";
                else if ("WA".equals(w2)) make = "Audi";
                else if ("1F".equals(w2)) make = "Ford";
                else if ("1G".equals(w2)) make = "GM";
                else if ("JH".equals(w2)) make = "Honda";
                else if ("JN".equals(w2)) make = "Nissan";
                else if ("JM".equals(w2)) make = "Mazda";
                else if ("JF".equals(w2)) make = "Subaru";
                else if ("KM".equals(w2)) make = "Hyundai";
                else if ("KN".equals(w2)) make = "Kia";
                else make = "";
            }
            int year = decodeVinYear(v.charAt(9), v.charAt(6));
            if (year > 0) out.put("year", year);
            if (!make.isEmpty()) out.put("make", make);
            String lbl = ((year > 0 ? year + " " : "") + make).trim();
            if (!lbl.isEmpty()) out.put("label", lbl);
        } catch (Exception ignored) {}
        return out;
    }

    private static int decodeVinYear(char c, char pos7) {
        boolean post2010 = Character.isLetter(pos7);
        String codes = "ABCDEFGHJKLMNPRSTVWXY123456789";
        int idx = codes.indexOf(c);
        if (idx < 0) return 0;
        int yr = 1980 + idx;
        if (yr < 1996 || (post2010 && yr < 2010)) yr += 30;
        return (yr >= 1996 && yr <= 2035) ? yr : 0;
    }

    /** Extract arbitrary bitfield (MSB-first default, optional LSB-first) matching PinOut's extractBits(). */
    public static long extractBits(List<Integer> bytes, int bitOffset, int bitLength, boolean lsbFirst) {
        if (bytes == null || bytes.isEmpty() || bitLength <= 0 || bitLength > 56) return 0L;
        long val = 0L;
        if (!lsbFirst) {
            for (int i = 0; i < bitLength; i++) {
                int bitPos = bitOffset + i;
                int byteIdx = bitPos / 8;
                int bitInByte = 7 - (bitPos % 8);
                int b = (byteIdx >= 0 && byteIdx < bytes.size()) ? (bytes.get(byteIdx) & 0xFF) : 0;
                val = (val << 1) | ((b >> bitInByte) & 1);
            }
        } else {
            for (int i = 0; i < bitLength; i++) {
                int bitPos = bitOffset + i;
                int byteIdx = bitPos / 8;
                int bitInByte = bitPos % 8;
                int b = (byteIdx >= 0 && byteIdx < bytes.size()) ? (bytes.get(byteIdx) & 0xFF) : 0;
                val |= ((long) ((b >> bitInByte) & 1)) << i;
            }
        }
        return val;
    }

    /** Evaluate a PinOut formula string against response payload bytes A, B, C, D... */
    public static Double evalFormula(String formula, List<Integer> bytes) {
        if (formula == null || formula.trim().isEmpty() || bytes == null || bytes.isEmpty()) return null;
        try {
            String expr = formula.trim();
            // Handle bits(offset,len[,lsb]) and sbits(offset,len[,lsb])
            java.util.regex.Matcher m = java.util.regex.Pattern
                    .compile("(s?bits|blsb)\\((\\d+),\\s*(\\d+)(?:,\\s*(\\d+))?\\)")
                    .matcher(expr);
            StringBuffer sb = new StringBuffer();
            while (m.find()) {
                String fn = m.group(1);
                int off = Integer.parseInt(m.group(2));
                int len = Integer.parseInt(m.group(3));
                boolean lsb = "blsb".equals(fn) || "1".equals(m.group(4));
                long raw = extractBits(bytes, off, len, lsb);
                if ("sbits".equals(fn) && len > 0 && len < 63 && (raw & (1L << (len - 1))) != 0L) {
                    raw -= (1L << len);
                }
                m.appendReplacement(sb, String.valueOf(raw));
            }
            m.appendTail(sb);
            expr = sb.toString();

            // Replace signed24(A,B,C) / signed16(A,B) / signed(A)
            if (expr.contains("signed24") && bytes.size() >= 3) {
                long v = ((bytes.get(0) & 0xFFL) << 16) | ((bytes.get(1) & 0xFFL) << 8) | (bytes.get(2) & 0xFFL);
                if ((v & 0x800000L) != 0) v -= 0x1000000L;
                expr = expr.replaceAll("signed24\\([^)]*\\)", String.valueOf(v));
            }
            if (expr.contains("signed16") && bytes.size() >= 2) {
                int v = ((bytes.get(0) & 0xFF) << 8) | (bytes.get(1) & 0xFF);
                if ((v & 0x8000) != 0) v -= 0x10000;
                expr = expr.replaceAll("signed16\\([^)]*\\)", String.valueOf(v));
            }

            // Substitute byte variables A..H
            char[] vars = {'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'};
            for (int i = 0; i < vars.length; i++) {
                int val = i < bytes.size() ? (bytes.get(i) & 0xFF) : 0;
                expr = expr.replaceAll("\\b" + vars[i] + "\\b", String.valueOf(val));
            }
            double res = new ExprParser(expr).parse();
            if (!Double.isFinite(res)) return null;
            return Math.round(res * 1000.0) / 1000.0;
        } catch (Exception e) {
            return null;
        }
    }

    private static final class ExprParser {
        private final String s;
        private int p = 0;
        ExprParser(String s) { this.s = s; }
        double parse() { return parseAddSub(); }
        private void skip() { while (p < s.length() && Character.isWhitespace(s.charAt(p))) p++; }
        private double parseAddSub() {
            double v = parseMulDiv();
            while (true) {
                skip();
                if (p < s.length() && s.charAt(p) == '+') { p++; v += parseMulDiv(); }
                else if (p < s.length() && s.charAt(p) == '-') { p++; v -= parseMulDiv(); }
                else break;
            }
            return v;
        }
        private double parseMulDiv() {
            double v = parseUnary();
            while (true) {
                skip();
                if (p < s.length() && s.charAt(p) == '*') { p++; v *= parseUnary(); }
                else if (p < s.length() && s.charAt(p) == '/') { p++; double d = parseUnary(); v = d == 0 ? 0 : v / d; }
                else break;
            }
            return v;
        }
        private double parseUnary() {
            skip();
            if (p < s.length() && s.charAt(p) == '+') { p++; return parseUnary(); }
            if (p < s.length() && s.charAt(p) == '-') { p++; return -parseUnary(); }
            if (p < s.length() && s.charAt(p) == '(') {
                p++;
                double v = parseAddSub();
                skip();
                if (p < s.length() && s.charAt(p) == ')') p++;
                return v;
            }
            int st = p;
            while (p < s.length() && (Character.isDigit(s.charAt(p)) || s.charAt(p) == '.')) p++;
            return st < p ? Double.parseDouble(s.substring(st, p)) : 0.0;
        }
    }
}
