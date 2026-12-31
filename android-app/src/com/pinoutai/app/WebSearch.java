package com.pinoutai.app;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Web search straight from the phone (DuckDuckGo's no-JavaScript results page, no account or key).
 * Only used when the user switched "web search from this phone" on: the search words leave the phone.
 */
final class WebSearch {
    private WebSearch() {}

    private static final Pattern RESULT = Pattern.compile(
            "<a[^>]*class=\"result__a\"[^>]*href=\"([^\"]+)\"[^>]*>(.*?)</a>.*?(?:<a[^>]*class=\"result__snippet\"[^>]*>(.*?)</a>)?",
            Pattern.DOTALL);

    static String search(String query) {
        try {
            String q = query == null ? "" : query.trim();
            if (q.isEmpty() || q.length() > 300) return error("empty or too long search");
            HttpURLConnection c = (HttpURLConnection) new URL("https://html.duckduckgo.com/html/?q=" + URLEncoder.encode(q, "UTF-8")).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(8000);
            c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) PinoutAI");
            c.setRequestProperty("Accept-Language", "en");
            if (c.getResponseCode() != 200) return error("search service answered " + c.getResponseCode());
            StringBuilder sb = new StringBuilder();
            try (InputStream in = c.getInputStream()) {
                byte[] buf = new byte[8192]; int n;
                while ((n = in.read(buf)) > 0 && sb.length() < 400_000) sb.append(new String(buf, 0, n, StandardCharsets.UTF_8));
            }
            String html = sb.toString();
            if (html.contains("anomaly") && !html.contains("result__a")) return error("the search service asked for a human check; try again later");
            JSONArray out = new JSONArray();
            Matcher m = RESULT.matcher(html);
            while (m.find() && out.length() < 5) {
                JSONObject o = new JSONObject();
                o.put("title", clean(m.group(2)));
                o.put("url", realUrl(m.group(1)));
                o.put("snippet", m.group(3) == null ? "" : clean(m.group(3)));
                out.put(o);
            }
            if (out.length() == 0) return error("no results");
            return new JSONObject().put("ok", true).put("results", out).toString();
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    private static String error(String msg) {
        try { return new JSONObject().put("ok", false).put("error", "Web search failed: " + msg).toString(); }
        catch (Exception e) { return "{\"ok\":false}"; }
    }

    private static String realUrl(String href) {
        try {
            int i = href.indexOf("uddg=");
            if (i >= 0) {
                String v = href.substring(i + 5);
                int amp = v.indexOf('&');
                if (amp >= 0) v = v.substring(0, amp);
                return URLDecoder.decode(v, "UTF-8");
            }
        } catch (Exception ignored) {}
        return href.startsWith("//") ? "https:" + href : href;
    }

    private static String clean(String s) {
        return s.replaceAll("<[^>]+>", "").replace("&amp;", "&").replace("&quot;", "\"").replace("&#x27;", "'")
                .replace("&lt;", "<").replace("&gt;", ">").replaceAll("\\s+", " ").trim();
    }
}
