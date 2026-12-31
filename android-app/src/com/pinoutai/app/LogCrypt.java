package com.pinoutai.app;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Optional encryption for the data logs (trip files, drive logs).
 *
 * Format: every protected line is "enc1:" + base64(iv + AES-GCM ciphertext). Plain and encrypted lines can be
 * mixed in one file, so the user can switch the option on or off at any time without migrating old files.
 * The key lives in the Android Keystore (never leaves the secure hardware on most phones).
 */
public final class LogCrypt {
    private static final String ALIAS = "pinoutai_logs_v1";
    private static final String PREFIX = "enc1:";
    private static volatile boolean enabled = false;

    private LogCrypt() {}

    public static void setEnabled(boolean on) { enabled = on; }
    /** Reads the user's "encrypt my logs" choice (set in Privacy & security). */
    public static void configureFrom(android.content.Context c) {
        enabled = c.getSharedPreferences("pinoutai_prefs", android.content.Context.MODE_PRIVATE).getBoolean("sec_encrypt_logs", false);
    }
    public static boolean isEnabled() { return enabled; }

    private static SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (!ks.containsAlias(ALIAS)) {
            KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
            kg.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setKeySize(256)
                    .build());
            return kg.generateKey();
        }
        return (SecretKey) ks.getKey(ALIAS, null);
    }

    /** Deletes the log key: every encrypted log becomes unreadable (used by "delete all my data"). */
    public static void destroyKey() {
        try {
            KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
            ks.load(null);
            if (ks.containsAlias(ALIAS)) ks.deleteEntry(ALIAS);
        } catch (Exception ignored) {}
    }

    /** One logical line (no trailing newline) -> the text to store, newline-terminated. */
    public static String encodeLine(String line) {
        if (!enabled) return line + "\n";
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key());
            byte[] ct = c.doFinal(line.getBytes(StandardCharsets.UTF_8));
            byte[] iv = c.getIV();
            byte[] all = new byte[iv.length + ct.length];
            System.arraycopy(iv, 0, all, 0, iv.length);
            System.arraycopy(ct, 0, all, iv.length, ct.length);
            return PREFIX + Base64.encodeToString(all, Base64.NO_WRAP) + "\n";
        } catch (Exception e) {
            // Never lose data because encryption failed; the user can see the setting and retry.
            return line + "\n";
        }
    }

    /** Text that may contain several lines, each of which may be plain or encrypted. Returns plain text. */
    public static String decodeText(String text) {
        if (text == null || !text.contains(PREFIX)) return text == null ? "" : text;
        StringBuilder out = new StringBuilder();
        for (String line : text.split("\n", -1)) {
            if (line.startsWith(PREFIX)) {
                try {
                    byte[] all = Base64.decode(line.substring(PREFIX.length()), Base64.NO_WRAP);
                    Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                    c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, all, 0, 12));
                    out.append(new String(c.doFinal(all, 12, all.length - 12), StandardCharsets.UTF_8)).append('\n');
                } catch (Exception e) {
                    out.append("# unreadable encrypted line (key was removed)\n");
                }
            } else if (!line.isEmpty()) {
                out.append(line).append('\n');
            }
        }
        return out.toString();
    }

    /** Encodes every line of a block of text. */
    public static String encodeText(String text) {
        if (!enabled) return text;
        StringBuilder sb = new StringBuilder();
        for (String line : text.split("\n", -1)) {
            if (!line.isEmpty()) sb.append(encodeLine(line));
        }
        return sb.toString();
    }
}
