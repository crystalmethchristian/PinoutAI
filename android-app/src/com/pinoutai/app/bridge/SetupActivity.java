package com.pinoutai.app.bridge;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class SetupActivity extends Activity {
    private TextView statusTv;
    private Button gpsBtn;

    /** Android asks in two steps: while using the app first, then all the time. */
    private void askForGps() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
        } else if (!Gps.allowed(this)) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 2);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        refreshStatus();
        if (code == 1 && results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) askForGps();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0B0F17"));
        root.setPadding(48, 48, 48, 48);

        TextView title = new TextView(this);
        title.setText("PinoutAI OBD");
        title.setTextColor(Color.WHITE);
        title.setTextSize(24);
        title.setGravity(Gravity.CENTER);
        root.addView(title);

        statusTv = new TextView(this);
        statusTv.setTextColor(Color.parseColor("#94A3B8"));
        statusTv.setTextSize(15);
        statusTv.setPadding(0, 24, 0, 36);
        statusTv.setGravity(Gravity.CENTER);
        root.addView(statusTv);

        Button startBtn = new Button(this);
        startBtn.setText("Connect to vLinker MC+");
        startBtn.setOnClickListener(v -> {
            Intent i = new Intent(this, ObdBridgeService.class);
            i.setAction(ObdBridgeService.ACTION_START);
            startForegroundService(i);
            refreshStatus();
        });
        root.addView(startBtn);

        Button stopBtn = new Button(this);
        stopBtn.setText("Disconnect & Stop");
        stopBtn.setOnClickListener(v -> {
            Intent i = new Intent(this, ObdBridgeService.class);
            i.setAction(ObdBridgeService.ACTION_STOP);
            startService(i);
            refreshStatus();
        });
        root.addView(stopBtn);

        gpsBtn = new Button(this);
        gpsBtn.setOnClickListener(v -> askForGps());
        root.addView(gpsBtn);

        setContentView(root);
        refreshStatus();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshStatus();
    }

    private void refreshStatus() {
        statusTv.setText(ObdBridgeService.getHumanStatus());
        gpsBtn.setText(Gps.allowed(this) ? "GPS in trip logs: on" : "Turn on GPS in trip logs (choose \"Allow all the time\")");
        gpsBtn.setEnabled(!Gps.allowed(this));
    }
}
