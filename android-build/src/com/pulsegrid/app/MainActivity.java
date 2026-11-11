package com.pulsegrid.app;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.PermissionRequest;
import android.webkit.JavascriptInterface;
import android.content.pm.PackageManager;
import android.content.Context;
import android.database.Cursor;
import android.provider.ContactsContract;
import android.os.Build;
import android.graphics.Color;

public class MainActivity extends Activity {
    private WebView webView;
    private static final String LOCAL_URL = "file:///android_asset/www/index.html";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Check runtime permissions for Android 6.0+
        if (Build.VERSION.SDK_INT >= 23) {
            String[] permissions = {
                "android.permission.READ_CONTACTS",
                "android.permission.CAMERA",
                "android.permission.RECORD_AUDIO"
            };
            boolean needReq = false;
            for (String p : permissions) {
                if (checkCallingOrSelfPermission(p) != PackageManager.PERMISSION_GRANTED) {
                    needReq = true;
                    break;
                }
            }
            if (needReq) {
                requestPermissions(permissions, 101);
            }
        }

        // Enable Hardware Acceleration for Butter-Smooth 60/120fps Rendering
        getWindow().setFlags(
            android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
            android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED
        );

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#090d16"));
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);
        webView.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setOffscreenPreRaster(true);

        // Native bridge for device contacts and hardware features
        webView.addJavascriptInterface(new ContactsBridge(this), "AndroidContacts");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                request.grant(request.getResources());
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("file://") || url.startsWith("data:") || url.startsWith("blob:")) {
                    return false;
                }
                view.loadUrl(url);
                return true;
            }

            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                // If remote network fails, fall back gracefully to local bundled app
                if (!failingUrl.equals(LOCAL_URL)) {
                    view.loadUrl(LOCAL_URL);
                }
            }
        });

        // Always load the offline bundled standalone React application
        webView.loadUrl(LOCAL_URL);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    public static class ContactsBridge {
        private Context context;

        public ContactsBridge(Context ctx) {
            this.context = ctx;
        }

        @JavascriptInterface
        public String getDeviceContactsJson() {
            StringBuilder json = new StringBuilder("[");
            try {
                Cursor cursor = context.getContentResolver().query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    new String[] {
                        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                        ContactsContract.CommonDataKinds.Phone.NUMBER
                    },
                    null, null, null
                );

                if (cursor != null) {
                    boolean first = true;
                    int count = 0;
                    while (cursor.moveToNext() && count < 300) {
                        String name = cursor.getString(0);
                        String phone = cursor.getString(1);
                        if (phone != null) {
                            if (!first) json.append(",");
                            first = false;
                            json.append("{\"name\":\"")
                                .append(name != null ? name.replace("\"", "\\\"") : "")
                                .append("\",\"phone\":\"")
                                .append(phone.replace("\"", "\\\""))
                                .append("\"}");
                            count++;
                        }
                    }
                    cursor.close();
                }
            } catch (Exception e) {
                // Permission not granted or query error
            }
            json.append("]");
            return json.toString();
        }

        @JavascriptInterface
        public boolean isNativeAndroid() {
            return true;
        }
    }
}
