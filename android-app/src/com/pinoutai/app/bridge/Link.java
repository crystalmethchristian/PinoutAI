package com.pinoutai.app.bridge;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.Intent;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbManager;
import android.os.Build;

import com.hoho.android.usbserial.driver.UsbSerialDriver;
import com.hoho.android.usbserial.driver.UsbSerialPort;
import com.hoho.android.usbserial.driver.UsbSerialProber;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/** One open connection to an ELM327 adapter: classic Bluetooth, Bluetooth LE or USB. */
abstract class Link {
    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    abstract InputStream in() throws IOException;
    abstract OutputStream out() throws IOException;
    abstract boolean isOpen();
    abstract void close();

    /** Bytes that arrive on another thread, read the way a socket stream is. */
    static final class Pipe extends InputStream {
        private byte[] data = new byte[4096];
        private int head = 0, tail = 0;

        synchronized void feed(byte[] bytes, int n) {
            if (tail + n > data.length) {
                byte[] next = new byte[Math.max(4096, (tail - head + n) * 2)];
                System.arraycopy(data, head, next, 0, tail - head);
                tail -= head;
                head = 0;
                data = next;
            }
            System.arraycopy(bytes, 0, data, tail, n);
            tail += n;
        }

        @Override public synchronized int available() { return tail - head; }

        @Override public synchronized int read() {
            if (head >= tail) return -1;
            int b = data[head++] & 0xFF;
            if (head == tail) head = tail = 0;
            return b;
        }
    }

    // ---------- classic Bluetooth (the vLinker MC+ default) ----------
    static final class Classic extends Link {
        private final BluetoothSocket socket;

        @SuppressLint("MissingPermission")
        Classic(BluetoothDevice device) throws IOException {
            socket = device.createRfcommSocketToServiceRecord(SPP);
            try {
                socket.connect();
            } catch (IOException e) {
                try { socket.close(); } catch (IOException ignored) {}
                throw e;
            }
        }

        @Override InputStream in() throws IOException { return socket.getInputStream(); }
        @Override OutputStream out() throws IOException { return socket.getOutputStream(); }
        @Override boolean isOpen() { return socket.isConnected(); }
        @Override void close() { try { socket.close(); } catch (IOException ignored) {} }
    }

    // ---------- simulated adapter for tests (development builds only; see scripts/fake_elm.py) ----------
    static final class Tcp extends Link {
        private final java.net.Socket socket = new java.net.Socket();

        Tcp(String host, int port) throws IOException {
            socket.connect(new java.net.InetSocketAddress(host, port), 3000);
        }

        @Override InputStream in() throws IOException { return socket.getInputStream(); }
        @Override OutputStream out() throws IOException { return socket.getOutputStream(); }
        @Override boolean isOpen() { return socket.isConnected() && !socket.isClosed(); }
        @Override void close() { try { socket.close(); } catch (IOException ignored) {} }
    }

    // ---------- USB (FTDI, CH340, CP210x, Prolific, CDC) ----------
    static final class Usb extends Link {
        private static final String ACTION = "com.pinoutai.app.USB_PERMISSION";
        private final Pipe pipe = new Pipe();
        private final UsbSerialPort port;
        private volatile boolean open = true;

        Usb(Context ctx) throws IOException {
            UsbManager usb = (UsbManager) ctx.getSystemService(Context.USB_SERVICE);
            List<UsbSerialDriver> drivers = UsbSerialProber.getDefaultProber().findAllDrivers(usb);
            if (drivers.isEmpty()) throw new IOException("No USB adapter plugged in");
            UsbSerialDriver driver = drivers.get(0);
            if (!usb.hasPermission(driver.getDevice())) {
                Intent answer = new Intent(ACTION).setPackage(ctx.getPackageName());
                usb.requestPermission(driver.getDevice(), PendingIntent.getBroadcast(ctx, 0, answer,
                        Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
                throw new IOException("Allow the USB adapter in the prompt on the phone");
            }
            UsbDeviceConnection connection = usb.openDevice(driver.getDevice());
            if (connection == null) throw new IOException("The phone could not open the USB adapter");
            port = driver.getPorts().get(0);
            port.open(connection);
            int baud = findBaud();
            port.setParameters(baud, 8, UsbSerialPort.STOPBITS_1, UsbSerialPort.PARITY_NONE);
            Thread reader = new Thread(() -> {
                byte[] buf = new byte[512];
                while (open) {
                    try {
                        int n = port.read(buf, 100);
                        if (n > 0) pipe.feed(buf, n);
                    } catch (IOException e) {
                        open = false;
                    }
                }
            }, "UsbElmReader");
            reader.setDaemon(true);
            reader.start();
        }

        /** Adapters ship at different speeds; keep the first one that answers in readable text. */
        private int findBaud() throws IOException {
            byte[] buf = new byte[256];
            for (int baud : new int[]{38400, 115200, 9600, 230400, 500000}) {
                port.setParameters(baud, 8, UsbSerialPort.STOPBITS_1, UsbSerialPort.PARITY_NONE);
                while (port.read(buf, 50) > 0) { /* drain */ }
                port.write("ATI\r".getBytes(), 300);
                StringBuilder reply = new StringBuilder();
                long until = System.currentTimeMillis() + 600;
                while (System.currentTimeMillis() < until && reply.indexOf(">") < 0) {
                    int n = port.read(buf, 100);
                    for (int i = 0; i < n; i++) reply.append((char) (buf[i] & 0xFF));
                }
                if (reply.indexOf("ELM") >= 0 || reply.indexOf(">") >= 0) return baud;
            }
            return 38400;
        }

        @Override InputStream in() { return pipe; }

        @Override OutputStream out() {
            return new OutputStream() {
                @Override public void write(int b) throws IOException { write(new byte[]{(byte) b}); }
                @Override public void write(byte[] bytes) throws IOException { port.write(bytes, 1000); }
            };
        }

        @Override boolean isOpen() { return open; }

        @Override void close() {
            open = false;
            try { port.close(); } catch (IOException ignored) {}
        }
    }

    // ---------- Bluetooth LE ----------
    @SuppressLint("MissingPermission")
    @SuppressWarnings("deprecation")
    static final class Ble extends Link {
        private static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
        // {service, notify, write}: vLinker / Veepeak, HM-10 clones, Nordic UART.
        private static final UUID[][] PROFILES = {
                {uuid("fff0"), uuid("fff1"), uuid("fff2")},
                {uuid("ffe0"), uuid("ffe1"), uuid("ffe1")},
                {UUID.fromString("6e400001-b5a3-f393-e0a9-e50e24dcca9e"),
                 UUID.fromString("6e400003-b5a3-f393-e0a9-e50e24dcca9e"),
                 UUID.fromString("6e400002-b5a3-f393-e0a9-e50e24dcca9e")},
        };
        private final Pipe pipe = new Pipe();
        private final Semaphore written = new Semaphore(0);
        private final CountDownLatch ready = new CountDownLatch(1);
        private volatile BluetoothGatt gatt;
        private volatile BluetoothGattCharacteristic writeChar;
        private volatile boolean open = false;

        private static UUID uuid(String shortId) {
            return UUID.fromString("0000" + shortId + "-0000-1000-8000-00805f9b34fb");
        }

        Ble(Context ctx, BluetoothDevice device) throws IOException {
            gatt = device.connectGatt(ctx, false, new BluetoothGattCallback() {
                @Override public void onConnectionStateChange(BluetoothGatt g, int status, int state) {
                    if (state == BluetoothProfile.STATE_CONNECTED) {
                        g.discoverServices();
                    } else if (state == BluetoothProfile.STATE_DISCONNECTED) {
                        open = false;
                        written.release();
                        ready.countDown();
                    }
                }

                @Override public void onServicesDiscovered(BluetoothGatt g, int status) {
                    for (UUID[] p : PROFILES) {
                        BluetoothGattService service = g.getService(p[0]);
                        if (service == null) continue;
                        BluetoothGattCharacteristic notify = service.getCharacteristic(p[1]);
                        BluetoothGattCharacteristic write = service.getCharacteristic(p[2]);
                        if (notify == null || write == null) continue;
                        writeChar = write;
                        g.setCharacteristicNotification(notify, true);
                        BluetoothGattDescriptor d = notify.getDescriptor(CCCD);
                        if (d == null) {
                            open = true;
                            ready.countDown();
                        } else {
                            d.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
                            if (!g.writeDescriptor(d)) ready.countDown();
                        }
                        return;
                    }
                    ready.countDown();
                }

                @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int status) {
                    open = status == BluetoothGatt.GATT_SUCCESS;
                    ready.countDown();
                }

                @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int status) {
                    written.release();
                }

                @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
                    byte[] value = c.getValue();
                    if (value != null) pipe.feed(value, value.length);
                }
            }, BluetoothDevice.TRANSPORT_LE);
            try {
                ready.await(12, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            if (!open) {
                close();
                throw new IOException("The Bluetooth LE adapter did not offer a serial service");
            }
        }

        @Override InputStream in() { return pipe; }

        @Override OutputStream out() {
            return new OutputStream() {
                private final ByteArrayOutputStream pending = new ByteArrayOutputStream();

                @Override public void write(int b) { pending.write(b); }

                @Override public void flush() throws IOException {
                    byte[] all = pending.toByteArray();
                    pending.reset();
                    // 20 bytes is what every BLE link accepts without negotiating more.
                    for (int off = 0; off < all.length; off += 20) {
                        byte[] piece = java.util.Arrays.copyOfRange(all, off, Math.min(all.length, off + 20));
                        written.drainPermits();
                        writeChar.setValue(piece);
                        if (!gatt.writeCharacteristic(writeChar)) throw new IOException("BLE write refused");
                        try {
                            if (!written.tryAcquire(2, TimeUnit.SECONDS) || !open) throw new IOException("BLE write failed");
                        } catch (InterruptedException e) {
                            throw new IOException("BLE write interrupted");
                        }
                    }
                }
            };
        }

        @Override boolean isOpen() { return open; }

        @Override void close() {
            open = false;
            BluetoothGatt g = gatt;
            gatt = null;
            if (g != null) {
                g.disconnect();
                g.close();
            }
        }
    }
}
