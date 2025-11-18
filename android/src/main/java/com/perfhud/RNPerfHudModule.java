package com.perfhud;

import android.app.ActivityManager;
import android.content.Context;
import android.os.Debug;
import android.view.Choreographer;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class RNPerfHudModule extends ReactContextBaseJavaModule {
    private static final String MODULE_NAME = "RNPerfHudModule";

    private Choreographer.FrameCallback frameCallback;
    private long lastFrameTime = 0;
    private int frameCount = 0;
    private double currentFps = 60.0;
    private boolean isMonitoring = false;

    public RNPerfHudModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return MODULE_NAME;
    }

    @ReactMethod
    public void startMonitoring() {
        if (isMonitoring) {
            return;
        }

        isMonitoring = true;
        lastFrameTime = System.nanoTime();
        frameCount = 0;

        frameCallback = new Choreographer.FrameCallback() {
            @Override
            public void doFrame(long frameTimeNanos) {
                if (!isMonitoring) {
                    return;
                }

                frameCount++;
                long currentTime = System.nanoTime();
                long elapsed = currentTime - lastFrameTime;

                // Update FPS every second (1 billion nanoseconds)
                if (elapsed >= 1_000_000_000L) {
                    currentFps = (double) frameCount * 1_000_000_000L / elapsed;
                    frameCount = 0;
                    lastFrameTime = currentTime;
                }

                Choreographer.getInstance().postFrameCallback(this);
            }
        };

        Choreographer.getInstance().postFrameCallback(frameCallback);
    }

    @ReactMethod
    public void stopMonitoring() {
        isMonitoring = false;
        if (frameCallback != null) {
            Choreographer.getInstance().removeFrameCallback(frameCallback);
            frameCallback = null;
        }
    }

    @ReactMethod
    public void getCurrentFps(Promise promise) {
        promise.resolve(currentFps);
    }

    @ReactMethod
    public void getMemoryUsage(Promise promise) {
        try {
            // Get memory info from Debug class
            Debug.MemoryInfo memoryInfo = new Debug.MemoryInfo();
            Debug.getMemoryInfo(memoryInfo);

            // Return total PSS (Proportional Set Size) in MB
            double memoryMB = memoryInfo.getTotalPss() / 1024.0;
            promise.resolve(memoryMB);
        } catch (Exception e) {
            promise.reject("memory_error", "Failed to get memory info: " + e.getMessage());
        }
    }
}
