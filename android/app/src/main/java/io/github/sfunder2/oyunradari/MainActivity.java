package io.github.sfunder2.oyunradari;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.os.Handler;
import android.os.Looper;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

/** Oyun Radarı web sitesini tam ekran WebView içinde açar. */
public class MainActivity extends Activity {

    static final String HOME = "https://sfunder2.github.io/oyun-radari-web/";
    private static final String HOST = "sfunder2.github.io";
    private static final String PATH = "/oyun-radari-web";

    private WebView web;
    private View offline;
    private TextView banner;
    private SwipeRefreshLayout refresh;
    private ConnectivityManager cm;
    private ConnectivityManager.NetworkCallback netCallback;
    private final Handler ui = new Handler(Looper.getMainLooper());
    // Yenileme çakışmasını önler: devam eden bir yenileme varken yenisi başlatılmaz.
    private boolean refreshing;
    private boolean refreshFailed;
    private final Runnable refreshTimeout = () -> finishRefresh(false);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bg));

        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // Çevrimdışı önbellek: bağlantı varken normal, yokken HTTP/service worker önbelleği (son kaydedilen veriler).
        s.setCacheMode(isOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " OyunRadariAndroid/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new Client());
        web.setWebChromeClient(new WebChromeClient());
        // Aşağı çekerek yenileme: mevcut sayfa ekranda kalır, yenileme arka planda yapılır.
        refresh = new SwipeRefreshLayout(this);
        refresh.setColorSchemeColors(getColor(R.color.accent));
        refresh.setProgressBackgroundColorSchemeColor(getColor(R.color.surface));
        // Sayfa kendi içinde yukarı kaydırılabiliyorsa çekme hareketi sayfaya bırakılır.
        refresh.setOnChildScrollUpCallback((parent, child) -> web.getScrollY() > 0);
        refresh.setOnRefreshListener(this::startRefresh);
        refresh.addView(web, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        banner = buildBanner();
        column.addView(banner, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        column.addView(refresh, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(column, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        offline = buildOfflineView();
        offline.setVisibility(View.GONE);
        root.addView(offline, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Android 15 uygulamayı kenardan kenara çizer; sistem çubuklarının altında kalmamak için boşluk bırak.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });

        setContentView(root);

        cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        updateOnlineState(isOnline());

        if (savedInstanceState != null) {
            web.restoreState(savedInstanceState);
        } else {
            web.loadUrl(startUrl(getIntent()));
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        Uri data = intent.getData();
        if (data != null && isOwn(data)) web.loadUrl(data.toString());
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (offline.getVisibility() == View.VISIBLE) {
            super.onBackPressed();
        } else if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
        CookieManager.getInstance().flush();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        updateOnlineState(isOnline());
        netCallback = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(Network n) { ui.post(() -> updateOnlineState(true)); }
            @Override public void onLost(Network n) { ui.post(() -> updateOnlineState(isOnline())); }
        };
        try { cm.registerDefaultNetworkCallback(netCallback); } catch (RuntimeException ignored) { netCallback = null; }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (netCallback != null) {
            try { cm.unregisterNetworkCallback(netCallback); } catch (RuntimeException ignored) { }
            netCallback = null;
        }
    }

    @Override
    protected void onDestroy() {
        ui.removeCallbacks(refreshTimeout);
        web.destroy();
        super.onDestroy();
    }

    private static String startUrl(Intent intent) {
        Uri data = intent == null ? null : intent.getData();
        return data != null && isOwn(data) ? data.toString() : HOME;
    }

    private static boolean isOwn(Uri uri) {
        String path = uri.getPath();
        return "https".equals(uri.getScheme())
                && HOST.equalsIgnoreCase(uri.getHost())
                && path != null && path.startsWith(PATH);
    }

    private void openExternally(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show();
        }
    }

    private boolean isOnline() {
        if (cm == null) cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        Network n = cm.getActiveNetwork();
        NetworkCapabilities c = n == null ? null : cm.getNetworkCapabilities(n);
        return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }

    /** Çevrimdışıyken önbellekten göstermeyi ve üstteki şeridi yönetir. */
    private void updateOnlineState(boolean online) {
        if (web == null || banner == null) return;
        banner.setVisibility(online ? View.GONE : View.VISIBLE);
        web.getSettings().setCacheMode(online ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    }

    private void startRefresh() {
        if (refreshing) return; // tek yenileme: çakışan istekleri yok say
        if (!isOnline()) {
            refresh.setRefreshing(false);
            Toast.makeText(this, R.string.refresh_offline, Toast.LENGTH_SHORT).show();
            return;
        }
        refreshing = true;
        refreshFailed = false;
        web.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
        String url = web.getUrl();
        if (url == null || url.startsWith("about:")) web.loadUrl(HOME); else web.reload();
        ui.postDelayed(refreshTimeout, 15000);
    }

    private void finishRefresh(boolean ok) {
        ui.removeCallbacks(refreshTimeout);
        if (!refreshing) return;
        refreshing = false;
        refresh.setRefreshing(false);
        if (!ok) Toast.makeText(this, R.string.refresh_failed, Toast.LENGTH_SHORT).show();
    }

    private TextView buildBanner() {
        float dp = getResources().getDisplayMetrics().density;
        TextView t = new TextView(this);
        t.setText(R.string.offline_banner);
        t.setTextColor(getColor(R.color.ink));
        t.setBackgroundColor(getColor(R.color.surface));
        t.setTextSize(13);
        t.setGravity(Gravity.CENTER);
        t.setPadding((int) (12 * dp), (int) (6 * dp), (int) (12 * dp), (int) (6 * dp));
        t.setVisibility(View.GONE);
        return t;
    }

    private View buildOfflineView() {
        float dp = getResources().getDisplayMetrics().density;
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(getColor(R.color.bg));
        int pad = (int) (32 * dp);
        box.setPadding(pad, pad, pad, pad);

        TextView title = new TextView(this);
        title.setText(R.string.offline_title);
        title.setTextColor(getColor(R.color.ink));
        title.setTextSize(22);
        title.setGravity(Gravity.CENTER);
        box.addView(title);

        TextView body = new TextView(this);
        body.setText(R.string.offline_body);
        body.setTextColor(getColor(R.color.muted));
        body.setTextSize(15);
        body.setGravity(Gravity.CENTER);
        body.setPadding(0, (int) (12 * dp), 0, (int) (24 * dp));
        box.addView(body);

        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setOnClickListener(v -> {
            offline.setVisibility(View.GONE);
            String url = web.getUrl();
            if (url == null || url.startsWith("about:")) web.loadUrl(HOME); else web.reload();
        });
        box.addView(retry);
        return box;
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isOwn(uri)) return false;
            // Mağaza sayfaları (Steam, PlayStation, Xbox, Nintendo) ve diğer bağlantılar tarayıcıda/kendi uygulamasında açılır.
            openExternally(uri);
            return true;
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (!request.isForMainFrame()) return;
            if (refreshing) {
                // Yenileme başarısız: mevcut (önbellekteki) sayfa ekranda kalır, kısa uyarı gösterilir.
                refreshFailed = true;
                ui.post(() -> {
                    finishRefresh(false);
                    web.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
                    web.reload(); // hata sayfası yerine önbellekteki sürümü geri getir
                });
                return;
            }
            offline.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (refreshing) finishRefresh(!refreshFailed);
            else updateOnlineState(isOnline());
            CookieManager.getInstance().flush();
        }
    }
}
