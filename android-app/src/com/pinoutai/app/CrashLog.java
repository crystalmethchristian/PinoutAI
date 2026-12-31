package com.pinoutai.app;

import android.content.Context;

import java.io.File;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Keeps the last crashes in a small local file so the "Send feedback" report can include them. Nothing is uploaded. */
public final class CrashLog {
    private CrashLog() {}
    private static boolean installed = false;

    public static File file(Context c) { return new File(c.getFilesDir(), "crash.log"); }

    public static synchronized void install(Context c) {
        if (installed) return;
        installed = true;
        final Context app = c.getApplicationContext();
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try { append(app, "CRASH in " + t.getName(), e); } catch (Throwable ignored) {}
            if (prev != null) prev.uncaughtException(t, e);
        });
    }

    public static void append(Context c, String what, Throwable e) {
        try {
            File f = file(c);
            StringWriter sw = new StringWriter();
            e.printStackTrace(new PrintWriter(sw));
            String stamp = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date());
            String block = "[" + stamp + "] " + what + "\n" + sw.toString().replaceAll("(?i)(sk-[A-Za-z0-9_-]{10,}|bearer\\s+\\S+)", "[removed]") + "\n";
            try (FileWriter w = new FileWriter(f, true)) { w.write(block); }
            if (f.length() > 60_000) {   // keep it small: drop the older half
                String all = new String(java.nio.file.Files.readAllBytes(f.toPath()), java.nio.charset.StandardCharsets.UTF_8);
                java.nio.file.Files.write(f.toPath(), all.substring(all.length() / 2).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            }
        } catch (Throwable ignored) {}
    }

    public static String tail(Context c, int chars) {
        try {
            String all = new String(java.nio.file.Files.readAllBytes(file(c).toPath()), java.nio.charset.StandardCharsets.UTF_8);
            return all.length() > chars ? all.substring(all.length() - chars) : all;
        } catch (Throwable e) { return ""; }
    }
}
