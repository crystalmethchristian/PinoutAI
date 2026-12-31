package com.pinoutai.app.bridge;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Looper;

/** Phone location for trip logs. Only on while a trip is being recorded. */
final class Gps implements LocationListener {
    private final Context context;
    private volatile boolean on = false;
    volatile double lat, lon;
    volatile long at = 0;

    Gps(Context context) {
        this.context = context;
    }

    /** Needs "Allow all the time": the bridge records while another app is on screen. */
    static boolean allowed(Context c) {
        return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                && c.checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @SuppressLint("MissingPermission")
    synchronized void set(boolean wanted) {
        LocationManager manager = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
        if (manager == null || wanted == on) return;
        try {
            if (wanted) {
                if (!allowed(context)) return;
                manager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this, Looper.getMainLooper());
            } else {
                manager.removeUpdates(this);
                at = 0;
            }
            on = wanted;
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onLocationChanged(Location fix) {
        if (fix.hasAccuracy() && fix.getAccuracy() > 60) return;
        lat = fix.getLatitude();
        lon = fix.getLongitude();
        at = System.currentTimeMillis();
    }

    // Older Android calls these, so they must exist.
    @Override public void onStatusChanged(String provider, int status, Bundle extras) {}
    @Override public void onProviderEnabled(String provider) {}
    @Override public void onProviderDisabled(String provider) {}
}
