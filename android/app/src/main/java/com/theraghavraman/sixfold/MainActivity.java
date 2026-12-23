package com.theraghavraman.sixfold;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.pm.PackageInfo;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

/** Shows the bundled web app and gives it the Back button and matching system bars. */
public class MainActivity extends Activity {
    // Google reserves this host for in-app content, so it never reaches the network. Scores are stored
    // against this address: changing it would make existing scores disappear.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final int OLDEST_WEBVIEW = 90;

    private final Bars bars = new Bars();
    private FrameLayout root;
    private WebView webView;
    private Saves saves;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        root = new FrameLayout(this);
        root.setBackground(bars);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                bars.setBottomHeight(i.bottom);
                showBars();
                return WindowInsets.CONSUMED;
            }
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            bars.setBottomHeight(insets.getSystemWindowInsetBottom());
            showBars();
            return insets.consumeSystemWindowInsets();
        });
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setStatusBarContrastEnforced(false);
            getWindow().setNavigationBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(Color.TRANSPARENT);
            getWindow().setNavigationBarColor(Color.TRANSPARENT);
        }
        warnIfWebViewIsOld();
        saves = new Saves(new File(getFilesDir(), "save"));
        buildWebView();
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void buildWebView() {
        webView = new WebView(this);
        webView.setBackgroundColor(Color.TRANSPARENT);
        root.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.requestApplyInsets();

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        // The games are drawings with words fitted inside them, so a larger phone text size would spill out.
        s.setTextZoom(100);

        webView.addJavascriptInterface(new Bridge(), "SixfoldApp");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                return asset(HOST.equals(uri.getHost()) && path != null && path.length() > 1 ? path.substring(1) : "");
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOST.equals(request.getUrl().getHost());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                try (InputStream in = getAssets().open("android.js")) {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] part = new byte[4096];
                    for (int n; (n = in.read(part)) > 0; ) out.write(part, 0, n);
                    view.evaluateJavascript(new String(out.toByteArray(), StandardCharsets.UTF_8), null);
                } catch (IOException e) {
                    throw new IllegalStateException(e);
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Android closed the page to free memory. Rebuild it: finished games are already saved.
                root.removeView(view);
                view.destroy();
                if (view == webView && !isFinishing()) buildWebView();
                return true;
            }
        });
        webView.loadUrl(START_URL);
    }

    private WebResourceResponse asset(String path) {
        String type = path.endsWith(".html") ? "text/html" : "application/octet-stream";
        // Always read from the APK, so an app update never shows old files.
        Map<String, String> headers = Collections.singletonMap("Cache-Control", "no-store");
        try {
            return new WebResourceResponse(type, type.startsWith("text/") ? "utf-8" : null, 200, "OK", headers,
                getAssets().open(path));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers,
                new ByteArrayInputStream(new byte[0]));
        }
    }

    private void warnIfWebViewIsOld() {
        PackageInfo info = WebView.getCurrentWebViewPackage();
        if (info == null || info.versionName == null) return;
        try {
            if (Integer.parseInt(info.versionName.split("\\.")[0]) < OLDEST_WEBVIEW) {
                Toast.makeText(this, R.string.old_webview, Toast.LENGTH_LONG).show();
            }
        } catch (NumberFormatException ignored) { }
    }

    /** The page pauses the game or goes back a screen. If there is nowhere to go back to, leave the app. */
    @Override
    @SuppressLint("GestureBackNavigation")
    public void onBackPressed() {
        webView.evaluateJavascript("window.App ? App.back() : false", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    /** Pauses a running game at once. The page also pauses when it is hidden, but a quick trip away can end before that. */
    @Override
    protected void onPause() {
        webView.evaluateJavascript("window.Engine && Engine.cur && Engine.cur.pause()", null);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        root.removeAllViews();
        webView.destroy();
        super.onDestroy();
    }

    /** Called from the page as window.SixfoldApp. These run off the main thread. */
    private class Bridge {
        /** Colours behind the status bar and the navigation bar. */
        @JavascriptInterface
        public void bars(String top, String bottom) {
            int t = Color.parseColor(top), b = Color.parseColor(bottom);
            runOnUiThread(() -> {
                bars.setColours(t, b);
                showBars();
            });
        }

        /* Scores and settings, kept in the app's private folder. */

        @JavascriptInterface
        public String loadText(String name) {
            return saves.read(name);
        }

        @JavascriptInterface
        public boolean saveText(String name, String text) {
            return saves.write(name, text);
        }

        @JavascriptInterface
        public boolean removeText(String name) {
            return saves.remove(name);
        }
    }

    /** Matches the bar icons to the colours behind them. Sideways, the navigation bar can sit beside the page. */
    private void showBars() {
        int top = bars.top, bottom = bars.bottomHeight > 0 ? bars.bottom : top;
        if (top == Color.TRANSPARENT) return;       // the page has not loaded yet
        boolean darkTop = Color.luminance(top) > 0.4f, darkBottom = Color.luminance(bottom) > 0.4f;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            int t = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
            int b = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (c != null) c.setSystemBarsAppearance((darkTop ? t : 0) | (darkBottom ? b : 0), t | b);
        } else {
            getWindow().setStatusBarColor(top);
            getWindow().setNavigationBarColor(bottom);
            getWindow().getDecorView().setSystemUiVisibility((darkTop ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0)
                | (darkBottom ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
        }
    }

    /** Fills the window behind the page with the top colour, and the strip under the page with the bottom colour. */
    private static class Bars extends Drawable {
        private final Paint paint = new Paint();
        private int top = Color.TRANSPARENT, bottom = Color.TRANSPARENT, bottomHeight = 0;

        void setColours(int t, int b) {
            top = t;
            bottom = b;
            invalidateSelf();
        }

        void setBottomHeight(int height) {
            bottomHeight = height;
            invalidateSelf();
        }

        @Override
        public void draw(Canvas canvas) {
            Rect r = getBounds();
            paint.setColor(top);
            canvas.drawRect(r.left, r.top, r.right, r.bottom - bottomHeight, paint);
            paint.setColor(bottom);
            canvas.drawRect(r.left, r.bottom - bottomHeight, r.right, r.bottom, paint);
        }

        @Override public void setAlpha(int alpha) { }
        @Override public void setColorFilter(ColorFilter filter) { }
        @Override public int getOpacity() { return PixelFormat.TRANSLUCENT; }
    }
}
