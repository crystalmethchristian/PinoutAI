package com.pinoutai.app;

import android.content.Intent;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.car.app.CarAppService;
import androidx.car.app.Screen;
import androidx.car.app.Session;
import androidx.car.app.validation.HostValidator;

/**
 * Android Auto entry point for PinoutAI.
 * Exposes live OBD-II telemetry, active DTC inspection (backed by bundled PinOut SQLite DB),
 * and hands-free spoken health readouts directly on the car's Android Auto head unit.
 */
public class PinoutCarAppService extends CarAppService {

    /** True while Android Auto has the dashboard open; the core service stays up for it. */
    static volatile boolean carActive = false;

    @Override
    public void onDestroy() {
        carActive = false;
        try { startService(new Intent(this, PinoutCoreService.class).setAction(PinoutCoreService.ACTION_START)); }
        catch (Exception ignored) {}
        super.onDestroy();
    }

    @NonNull
    @Override
    public HostValidator createHostValidator() {
        // Test builds accept any host; a release build only accepts the hosts in the library's allow-list.
        boolean debuggable = (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (debuggable) return HostValidator.ALLOW_ALL_HOSTS_VALIDATOR;
        return new HostValidator.Builder(getApplicationContext())
                .addAllowedHosts(androidx.car.app.R.array.hosts_allowlist_sample)
                .build();
    }

    @NonNull
    @Override
    public Session onCreateSession() {
        carActive = true;
        try {
            Intent svc = new Intent(this, PinoutCoreService.class);
            svc.setAction(PinoutCoreService.ACTION_START);
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc);
            else startService(svc);
        } catch (Exception ignored) {}

        return new Session() {
            @NonNull
            @Override
            public Screen onCreateScreen(@NonNull Intent intent) {
                return new PinoutCarDashboardScreen(getCarContext());
            }
        };
    }
}
