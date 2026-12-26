package com.apnabazaar.pk;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends AppCompatActivity {

    private static final String APP_URL = "https://apna-bazaar-pk.web.app/welcome.html";
    private static final String APP_HOST = "apna-bazaar-pk.web.app";
    private static final String UPDATE_CONFIG_URL =
            "https://firestore.googleapis.com/v1/projects/apna-bazaar-pk/databases/(default)/documents/admin_settings/public";
    private static final String DEFAULT_PLAY_STORE_URL =
            "https://play.google.com/store/apps/details?id=com.apnabazaar.pk";
    private static final int REQ_LOCATION = 1001;
    private static final int REQ_CAMERA = 1002;

    private final ExecutorService networkExecutor = Executors.newSingleThreadExecutor();

    private FrameLayout rootContainer;
    private WebView webView;
    private ProgressBar progressBar;
    private LinearLayout offlineView;
    private AlertDialog forceUpdateDialog;
    private boolean isForceUpdateRequired = false;

    private ValueCallback<Uri[]> fileUploadCallback;
    private Uri cameraPhotoUri;
    private GeolocationPermissions.Callback pendingGeoCallback;
    private String pendingGeoOrigin;
    private WebChromeClient.FileChooserParams pendingFileParams;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
            registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
                if (fileUploadCallback == null) return;
                Uri[] results = null;
                if (result.getResultCode() == RESULT_OK) {
                    Intent data = result.getData();
                    if (data != null && (data.getData() != null || data.getClipData() != null)) {
                        if (data.getClipData() != null) {
                            ClipData clip = data.getClipData();
                            List<Uri> uris = new ArrayList<>();
                            for (int i = 0; i < clip.getItemCount(); i++) {
                                Uri u = clip.getItemAt(i).getUri();
                                if (u != null) uris.add(u);
                            }
                            results = uris.toArray(new Uri[0]);
                        } else if (data.getData() != null) {
                            results = new Uri[]{data.getData()};
                        }
                    } else if (cameraPhotoUri != null) {
                        results = new Uri[]{cameraPhotoUri};
                    }
                }
                fileUploadCallback.onReceiveValue(results);
                fileUploadCallback = null;
                cameraPhotoUri = null;
            });

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        rootContainer = findViewById(R.id.rootContainer);
        webView = findViewById(R.id.webView);
        progressBar = findViewById(R.id.progressBar);
        offlineView = findViewById(R.id.offlineView);
        Button btnRetry = findViewById(R.id.btnRetry);

        // Strictly respect Status Bar (top clock/battery/notch) & Bottom Nav Bar without double-padding keyboard (IME)
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer, (v, windowInsets) -> {
            Insets sysBars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout()
            );
            boolean imeVisible = windowInsets.isVisible(WindowInsetsCompat.Type.ime());
            int bottomPad = imeVisible ? 0 : sysBars.bottom;
            v.setPadding(sysBars.left, sysBars.top, sysBars.right, bottomPad);
            return windowInsets;
        });
        applySystemBarsTheme(false);

        btnRetry.setOnClickListener(v -> {
            offlineView.setVisibility(View.GONE);
            webView.setVisibility(View.VISIBLE);
            webView.reload();
            checkRemoteForceUpdate();
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.addJavascriptInterface(new AndroidThemeBridge(), "ApnaBazaarAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                if (!isForceUpdateRequired) {
                    offlineView.setVisibility(View.GONE);
                    webView.setVisibility(View.VISIBLE);
                    progressBar.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.US) : "";
                String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.US) : "";

                // Phone Calls
                if ("tel".equals(scheme)) {
                    openExternalIntent(new Intent(Intent.ACTION_DIAL, uri));
                    return true;
                }

                // WhatsApp, Email, Maps, SMS, Play Store
                if ("whatsapp".equals(scheme) || "mailto".equals(scheme) || "geo".equals(scheme)
                        || "sms".equals(scheme) || "market".equals(scheme)
                        || host.contains("wa.me") || host.contains("api.whatsapp.com")
                        || host.contains("maps.google") || host.contains("play.google.com")) {
                    openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
                    return true;
                }

                // Keep Apna Bazaar pages inside WebView
                if (host.equals(APP_HOST) || host.endsWith("firebaseapp.com") || host.endsWith("accounts.google.com")) {
                    return false;
                }

                openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && !isForceUpdateRequired) {
                    progressBar.setVisibility(View.GONE);
                    webView.setVisibility(View.GONE);
                    offlineView.setVisibility(View.VISIBLE);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progressBar.setProgress(newProgress);
                if (newProgress >= 100) progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.ACCESS_FINE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                } else {
                    pendingGeoOrigin = origin;
                    pendingGeoCallback = callback;
                    ActivityCompat.requestPermissions(MainActivity.this,
                            new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION},
                            REQ_LOCATION);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileUploadCallback != null) {
                    fileUploadCallback.onReceiveValue(null);
                }
                fileUploadCallback = callback;
                pendingFileParams = params;

                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA)
                        != PackageManager.PERMISSION_GRANTED) {
                    ActivityCompat.requestPermissions(MainActivity.this,
                            new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                } else {
                    launchFileAndCameraChooser(params);
                }
                return true;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (isForceUpdateRequired) {
                    finishAffinity();
                    return;
                }
                String currentUrl = webView.getUrl() != null ? webView.getUrl() : "";
                boolean isWelcomeRoot = currentUrl.endsWith("/welcome.html") || currentUrl.endsWith(APP_HOST + "/");
                if (webView.canGoBack() && !isWelcomeRoot) {
                    webView.goBack();
                } else {
                    showNativeExitDialog();
                }
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_URL);
        }

        checkRemoteForceUpdate();
    }

    @Override
    protected void onResume() {
        super.onResume();
        checkRemoteForceUpdate();
    }

    // ----------------------------------------------------------------------
    // REMOTE FORCE UPDATE CHECK (Controlled Live from Admin Panel -> Firestore)
    // ----------------------------------------------------------------------
    private long getInstalledVersionCode() {
        try {
            PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
            return PackageInfoCompat.getLongVersionCode(pInfo);
        } catch (Exception e) {
            return 1L;
        }
    }

    private void checkRemoteForceUpdate() {
        final long currentVersionCode = getInstalledVersionCode();
        networkExecutor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(UPDATE_CONFIG_URL);
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(6000);
                if (conn.getResponseCode() != 200) return;

                StringBuilder sb = new StringBuilder();
                try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
                    String line;
                    while ((line = br.readLine()) != null) sb.append(line);
                }

                JSONObject root = new JSONObject(sb.toString());
                JSONObject fields = root.optJSONObject("fields");
                if (fields == null) return;

                boolean forceEnabled = readFirestoreBool(fields, "forceUpdateEnabled", false);
                long minVersionCode = readFirestoreLong(fields, "minAppVersionCode", 1L);
                String latestName = readFirestoreString(fields, "latestAppVersionName", "");
                String updateUrl = readFirestoreString(fields, "updateUrl", DEFAULT_PLAY_STORE_URL);
                String updateMsg = readFirestoreString(fields, "updateMessage",
                        "Apna Bazaar ka naya version aa gaya hai! Behtareen features ke liye app update karein.");

                if (forceEnabled && currentVersionCode < minVersionCode) {
                    runOnUiThread(() -> showForceUpdateDialog(latestName, updateMsg, updateUrl));
                } else if (isForceUpdateRequired) {
                    runOnUiThread(() -> {
                        isForceUpdateRequired = false;
                        if (forceUpdateDialog != null && forceUpdateDialog.isShowing()) {
                            forceUpdateDialog.dismiss();
                        }
                        webView.setVisibility(View.VISIBLE);
                    });
                }
            } catch (Exception ignored) {
                // Offline or transient network issue — allow normal offline screen/app flow
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private boolean readFirestoreBool(JSONObject fields, String key, boolean fallback) {
        JSONObject obj = fields.optJSONObject(key);
        return obj != null ? obj.optBoolean("booleanValue", fallback) : fallback;
    }

    private long readFirestoreLong(JSONObject fields, String key, long fallback) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return fallback;
        if (obj.has("integerValue")) {
            try { return Long.parseLong(obj.optString("integerValue", String.valueOf(fallback))); }
            catch (Exception ignored) {}
        }
        if (obj.has("doubleValue")) {
            return Math.round(obj.optDouble("doubleValue", fallback));
        }
        return fallback;
    }

    private String readFirestoreString(JSONObject fields, String key, String fallback) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return fallback;
        String val = obj.optString("stringValue", "").trim();
        return val.isEmpty() ? fallback : val;
    }

    private void showForceUpdateDialog(String latestVersionName, String message, String updateUrl) {
        if (isFinishing() || isDestroyed()) return;
        isForceUpdateRequired = true;
        webView.setVisibility(View.INVISIBLE);

        if (forceUpdateDialog != null && forceUpdateDialog.isShowing()) return;

        String title = (latestVersionName != null && !latestVersionName.isEmpty())
                ? "Update Required (v" + latestVersionName + ")"
                : "New Update Required";

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setTitle(title)
                .setMessage(message)
                .setCancelable(false)
                .setPositiveButton("Update Now", null)
                .setNegativeButton("Exit App", (d, w) -> finishAffinity())
                .create();

        dialog.setCanceledOnTouchOutside(false);
        dialog.setOnShowListener(d -> {
            Button btnUpdate = dialog.getButton(AlertDialog.BUTTON_POSITIVE);
            if (btnUpdate != null) {
                btnUpdate.setOnClickListener(v -> openUpdateLink(updateUrl));
            }
        });

        forceUpdateDialog = dialog;
        dialog.show();
    }

    private void openUpdateLink(String updateUrl) {
        String target = (updateUrl != null && !updateUrl.trim().isEmpty()) ? updateUrl.trim() : DEFAULT_PLAY_STORE_URL;
        // Prefer Google Play Store app directly when pointing to Play Store
        if (target.contains("play.google.com/store/apps/details?id=")) {
            try {
                Uri playUri = Uri.parse(target);
                String pkg = playUri.getQueryParameter("id");
                if (pkg != null && !pkg.isEmpty()) {
                    Intent marketIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
                    marketIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(marketIntent);
                    return;
                }
            } catch (Exception ignored) {
                // Fall back to browser link below
            }
        }
        Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(target));
        browserIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        openExternalIntent(browserIntent);
    }

    private void launchFileAndCameraChooser(WebChromeClient.FileChooserParams params) {
        Intent contentIntent = new Intent(Intent.ACTION_GET_CONTENT);
        contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
        contentIntent.setType("image/*");
        if (params != null && params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) {
            contentIntent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }

        List<Intent> extraIntents = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            Intent cameraIntent = createCameraIntent();
            if (cameraIntent != null) extraIntents.add(cameraIntent);
        }

        Intent chooser = Intent.createChooser(contentIntent, "Photo Select Karein");
        if (!extraIntents.isEmpty()) {
            chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, extraIntents.toArray(new Intent[0]));
        }
        try {
            fileChooserLauncher.launch(chooser);
        } catch (Exception e) {
            if (fileUploadCallback != null) {
                fileUploadCallback.onReceiveValue(null);
                fileUploadCallback = null;
            }
        }
    }

    private Intent createCameraIntent() {
        Intent takePic = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        try {
            File dir = new File(getCacheDir(), "images");
            if (!dir.exists()) dir.mkdirs();
            String ts = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
            File photoFile = File.createTempFile("AB_" + ts + "_", ".jpg", dir);
            cameraPhotoUri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", photoFile);
            takePic.putExtra(MediaStore.EXTRA_OUTPUT, cameraPhotoUri);
            takePic.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            return takePic;
        } catch (IOException e) {
            cameraPhotoUri = null;
            return null;
        }
    }

    private void openExternalIntent(Intent intent) {
        try {
            startActivity(intent);
        } catch (Exception ignored) {
        }
    }

    private void showNativeExitDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Apna Bazaar")
                .setMessage("Kya aap app band karna chahte hain?")
                .setPositiveButton("Yes", (d, w) -> finish())
                .setNegativeButton("No", (d, w) -> d.dismiss())
                .show();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_LOCATION && pendingGeoCallback != null) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            pendingGeoCallback.invoke(pendingGeoOrigin, granted, false);
            pendingGeoCallback = null;
            pendingGeoOrigin = null;
        } else if (requestCode == REQ_CAMERA && fileUploadCallback != null) {
            launchFileAndCameraChooser(pendingFileParams);
            pendingFileParams = null;
        }
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    private void applySystemBarsTheme(boolean isDark) {
        int barColor = isDark ? Color.parseColor("#272C30") : Color.parseColor("#FFFFFF");
        if (rootContainer != null) {
            rootContainer.setBackgroundColor(barColor);
        }
        getWindow().setStatusBarColor(barColor);
        getWindow().setNavigationBarColor(barColor);
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isDark);
            controller.setAppearanceLightNavigationBars(!isDark);
        }
    }

    private class AndroidThemeBridge {
        @JavascriptInterface
        public void setTheme(String theme) {
            final boolean isDark = "dark".equalsIgnoreCase(theme);
            runOnUiThread(() -> applySystemBarsTheme(isDark));
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        networkExecutor.shutdownNow();
    }
}
