package com.pinoutai.app.bridge;

import android.bluetooth.BluetoothDevice;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Starts OBD when the phone connects to the chosen Bluetooth device (usually the
 * car stereo), with no app open, and stops it when that device goes away.
 */
public class TriggerReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        BluetoothDevice device = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
        String chosen = context.getSharedPreferences("bridge", Context.MODE_PRIVATE).getString("trigger", "");
        if (device == null || chosen.isEmpty() || !chosen.equals("bt:" + device.getAddress())) return;
        Intent service = new Intent(context, ObdBridgeService.class);
        try {
            if (BluetoothDevice.ACTION_ACL_CONNECTED.equals(intent.getAction())) {
                service.setAction(ObdBridgeService.ACTION_START);
                context.startForegroundService(service);
            } else if (BluetoothDevice.ACTION_ACL_DISCONNECTED.equals(intent.getAction()) && ObdBridgeService.isRunning()) {
                service.setAction(ObdBridgeService.ACTION_STOP);
                context.startService(service);
            }
        } catch (RuntimeException ignored) {
            // Android refused a background start; opening the app still works.
        }
    }
}
