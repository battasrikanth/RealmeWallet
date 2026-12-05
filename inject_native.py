import os
import re

BASE = "android/app/src/main"
JAVA = f"{BASE}/java/com/realmewallet/vault"
RES = f"{BASE}/res"


def w(path, txt):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(txt.lstrip("\n"))


# --- 1. Custom Realmeow App Icon & 1x1 Widget Drawables ---
w(f"{RES}/drawable/ic_launcher_background.xml", """
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#0E111B" android:pathData="M0,0h108v108h-108z" />
    <path android:fillColor="#FFE066" android:fillAlpha="0.14" android:pathData="M54,10a44,44 0 1,0 0,88a44,44 0 1,0 0,-88z" />
</vector>""")

w(f"{RES}/drawable/ic_launcher_foreground.xml", """
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Wallet base card -->
    <path android:fillColor="#FFE066" android:pathData="M24,38c0,-4.4 3.6,-8 8,-8h44c4.4,0 8,3.6 8,8v34c0,4.4 -3.6,8 -8,8H32c-4.4,0 -8,-3.6 -8,-8V38z" />
    <!-- Cat ears on top of wallet -->
    <path android:fillColor="#FFE066" android:pathData="M31,31L36,20L46,31Z" />
    <path android:fillColor="#FFE066" android:pathData="M77,31L72,20L62,31Z" />
    <path android:fillColor="#111318" android:pathData="M34,30L37,24L42,30Z" />
    <path android:fillColor="#111318" android:pathData="M74,30L71,24L66,30Z" />
    <!-- Sleek black Realmeow shades -->
    <path android:fillColor="#111318" android:pathData="M28,44h52v9c0,4 -3,7 -7,7H60c-3,0 -5,-2 -6,-5c-1,3 -3,5 -6,5H35c-4,0 -7,-3 -7,-7V44z" />
    <!-- Specular shine on shades -->
    <path android:fillColor="#FFE066" android:fillAlpha="0.35" android:pathData="M33,47h8l-3,8h-5z" />
    <path android:fillColor="#FFE066" android:fillAlpha="0.35" android:pathData="M60,47h8l-3,8h-5z" />
    <!-- Cute cat nose & card accent bar -->
    <path android:fillColor="#111318" android:pathData="M51,64h6l-3,4z" />
    <path android:fillColor="#111318" android:fillAlpha="0.85" android:pathData="M34,71h40v3H34z" />
</vector>""")

# Remove any raster mipmap launcher foregrounds that might override vector on some APIs only if needed;
# write adaptive icon xmls cleanly so Android 14 uses our custom vector icon
for mip in ["mipmap-anydpi-v26"]:
    w(f"{RES}/{mip}/ic_launcher.xml", """
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>""")
    w(f"{RES}/{mip}/ic_launcher_round.xml", """
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>""")

w(f"{RES}/drawable/widget_1x1_bg.xml", """
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="135" android:startColor="#171C2E" android:endColor="#0B0D14" android:type="linear" />
    <stroke android:width="1.5dp" android:color="#66FFE066" />
    <corners android:radius="20dp" />
</shape>""")

w(f"{RES}/drawable/widget_qr_dot.xml", """
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">
    <solid android:color="#22C55E" />
    <stroke android:width="1.5dp" android:color="#0B0D14" />
</shape>""")

w(f"{RES}/layout/widget_launcher_1x1.xml", """
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_1x1_bg"
    android:padding="6dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:gravity="center"
        android:orientation="vertical">

        <ImageView
            android:id="@+id/iv_widget_icon"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:contentDescription="Realme Wallet"
            android:src="@drawable/ic_launcher_foreground" />

        <TextView
            android:id="@+id/tv_widget_label"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Wallet"
            android:textColor="#FFE066"
            android:textSize="9sp"
            android:textStyle="bold" />
    </LinearLayout>

    <ImageView
        android:id="@+id/iv_qr_active_dot"
        android:layout_width="11dp"
        android:layout_height="11dp"
        android:layout_alignParentTop="true"
        android:layout_alignParentEnd="true"
        android:contentDescription="Active QR"
        android:src="@drawable/widget_qr_dot"
        android:visibility="gone" />
</RelativeLayout>""")

w(f"{RES}/xml/widget_launcher_1x1_info.xml", """
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_launcher_1x1"
    android:minWidth="40dp"
    android:minHeight="40dp"
    android:minResizeWidth="40dp"
    android:minResizeHeight="40dp"
    android:resizeMode="none"
    android:targetCellWidth="1"
    android:targetCellHeight="1"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />""")

sp = f"{RES}/values/strings.xml"
if os.path.exists(sp):
    st = open(sp, encoding="utf-8").read()
    if "widget_launcher_1x1_label" not in st:
        st = st.replace(
            "</resources>",
            '    <string name="widget_launcher_1x1_label">Realme Wallet (1×1 Quick Launch)</string>\n</resources>'
        )
        w(sp, st)

# --- 2. MainActivity.java (FLAG_SECURE + HIDE_OVERLAY_WINDOWS + Share Intent Bridge) ---
w(f"{JAVA}/MainActivity.java", """
package com.realmewallet.vault;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RealmeWalletNativePlugin.class);
        super.onCreate(savedInstanceState);

        // Block screenshots, screen recordings & blank Recent Apps preview
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        );

        // Block third-party overlay windows on Android 12+ (API 31+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            getWindow().setHideOverlayWindows(true);
        }

        handleShareIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleShareIntent(intent);
    }

    private void handleShareIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        String type = intent.getType();
        if (Intent.ACTION_SEND.equals(action) && type != null) {
            RealmeWalletNativePlugin.captureShareIntent(getApplicationContext(), intent);
        }
    }
}
""")

# --- 3. RealmeWalletNativePlugin.java (Share Receiver + PdfRenderer + Brightness + Sensitive Clipboard + Widget Refresh) ---
w(f"{JAVA}/RealmeWalletNativePlugin.java", """
package com.realmewallet.vault;

import android.content.ClipData;
import android.content.ClipDescription;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.PersistableBundle;
import android.util.Base64;
import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

@CapacitorPlugin(name = "RealmeWalletNative")
public class RealmeWalletNativePlugin extends Plugin {
    private static volatile JSObject pendingSharePayload = null;
    private static volatile RealmeWalletNativePlugin activeInstance = null;

    @Override
    public void load() {
        super.load();
        activeInstance = this;
    }

    public static void captureShareIntent(Context ctx, Intent intent) {
        try {
            String mime = intent.getType();
            String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            String extraText = intent.getStringExtra(Intent.EXTRA_TEXT);
            Uri streamUri = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                streamUri = intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri.class);
            } else {
                streamUri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            }

            JSObject payload = new JSObject();
            payload.put("mimeType", mime != null ? mime : "");
            if (subject != null) payload.put("subject", subject);
            if (extraText != null) payload.put("text", extraText);
            payload.put("receivedAt", System.currentTimeMillis());

            if (streamUri != null) {
                if (mime != null && mime.contains("pdf")) {
                    String dataUrl = renderPdfUriToDataUrl(ctx, streamUri);
                    if (dataUrl != null) {
                        payload.put("imageDataUrl", dataUrl);
                        payload.put("kind", "pdf");
                    }
                } else {
                    String dataUrl = readImageUriToDataUrl(ctx, streamUri);
                    if (dataUrl != null) {
                        payload.put("imageDataUrl", dataUrl);
                        payload.put("kind", "image");
                    }
                }
            } else if (extraText != null && !extraText.trim().isEmpty()) {
                payload.put("kind", "text");
            } else {
                return;
            }

            pendingSharePayload = payload;
            RealmeWalletNativePlugin inst = activeInstance;
            if (inst != null) {
                inst.notifyListeners("sharedTicket", payload);
            }
        } catch (Exception ignored) {
        }
    }

    private static String readImageUriToDataUrl(Context ctx, Uri uri) {
        try (InputStream in = ctx.getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            Bitmap bmp = BitmapFactory.decodeStream(in);
            if (bmp == null) return null;
            int maxDim = 1400;
            int w = bmp.getWidth();
            int h = bmp.getHeight();
            if (w > maxDim || h > maxDim) {
                float scale = Math.min((float) maxDim / w, (float) maxDim / h);
                Bitmap scaled = Bitmap.createScaledBitmap(bmp, Math.round(w * scale), Math.round(h * scale), true);
                bmp.recycle();
                bmp = scaled;
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 100, out);
            bmp.recycle();
            return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }

    private static String renderPdfUriToDataUrl(Context ctx, Uri uri) {
        File tmp = null;
        try {
            tmp = File.createTempFile("rw_share_", ".pdf", ctx.getCacheDir());
            try (InputStream in = ctx.getContentResolver().openInputStream(uri);
                 FileOutputStream fos = new FileOutputStream(tmp)) {
                if (in == null) return null;
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) fos.write(buf, 0, n);
            }
            return renderPdfFileToDataUrl(tmp);
        } catch (Exception e) {
            return null;
        } finally {
            if (tmp != null && tmp.exists()) tmp.delete();
        }
    }

    private static String renderPdfFileToDataUrl(File file) {
        ParcelFileDescriptor pfd = null;
        PdfRenderer renderer = null;
        PdfRenderer.Page page = null;
        try {
            pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
            renderer = new PdfRenderer(pfd);
            if (renderer.getPageCount() < 1) return null;
            page = renderer.openPage(0);
            int targetW = Math.min(Math.max(page.getWidth() * 2, 900), 1500);
            float ratio = (float) targetW / Math.max(page.getWidth(), 1);
            int targetH = Math.max(Math.round(page.getHeight() * ratio), 400);
            Bitmap bmp = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bmp);
            canvas.drawColor(Color.WHITE);
            page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 95, out);
            bmp.recycle();
            return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        } finally {
            try { if (page != null) page.close(); } catch (Exception ignored) {}
            try { if (renderer != null) renderer.close(); } catch (Exception ignored) {}
            try { if (pfd != null) pfd.close(); } catch (Exception ignored) {}
        }
    }

    @PluginMethod
    public void consumePendingShare(PluginCall call) {
        JSObject res = new JSObject();
        if (pendingSharePayload != null) {
            res.put("hasShare", true);
            res.put("payload", pendingSharePayload);
            pendingSharePayload = null;
        } else {
            res.put("hasShare", false);
        }
        call.resolve(res);
    }

    @PluginMethod
    public void renderPdfBase64(PluginCall call) {
        String b64 = call.getString("base64", "");
        if (b64 == null || b64.isEmpty()) {
            call.reject("Empty PDF data");
            return;
        }
        File tmp = null;
        try {
            int comma = b64.indexOf(',');
            if (comma != -1) b64 = b64.substring(comma + 1);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            tmp = File.createTempFile("rw_upload_", ".pdf", getContext().getCacheDir());
            try (FileOutputStream fos = new FileOutputStream(tmp)) {
                fos.write(bytes);
            }
            String dataUrl = renderPdfFileToDataUrl(tmp);
            if (dataUrl == null) {
                call.reject("Could not render PDF");
                return;
            }
            JSObject out = new JSObject();
            out.put("imageDataUrl", dataUrl);
            call.resolve(out);
        } catch (Exception e) {
            call.reject("PDF render failed: " + e.getMessage());
        } finally {
            if (tmp != null && tmp.exists()) tmp.delete();
        }
    }

    @PluginMethod
    public void setBrightness(PluginCall call) {
        final float level = call.getFloat("level", -1.0f);
        if (getActivity() == null) {
            call.resolve();
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                WindowManager.LayoutParams lp = getActivity().getWindow().getAttributes();
                lp.screenBrightness = level;
                getActivity().getWindow().setAttributes(lp);
            } catch (Exception ignored) {}
            call.resolve();
        });
    }

    @PluginMethod
    public void copySensitive(PluginCall call) {
        final String text = call.getString("text", "");
        if (text == null || text.isEmpty()) {
            call.resolve();
            return;
        }
        try {
            ClipboardManager cm = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) {
                ClipData clip = ClipData.newPlainText("Realme Wallet", text);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    PersistableBundle extras = new PersistableBundle();
                    extras.putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true);
                    clip.getDescription().setExtras(extras);
                }
                cm.setPrimaryClip(clip);

                // Auto-clear clipboard after 30 seconds for card/CVV hygiene
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    try {
                        ClipData current = cm.getPrimaryClip();
                        if (current != null && current.getItemCount() > 0) {
                            CharSequence curText = current.getItemAt(0).getText();
                            if (curText != null && text.equals(curText.toString())) {
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                                    cm.clearPrimaryClip();
                                } else {
                                    cm.setPrimaryClip(ClipData.newPlainText("", ""));
                                }
                            }
                        }
                    } catch (Exception ignored) {}
                }, 30000);
            }
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void refreshWidget(PluginCall call) {
        RealmeWalletWidgetProvider.updateAll(getContext());
        call.resolve();
    }
}
""")

# --- 4. RealmeWalletWidgetProvider.java (Native 1x1 Home-Screen Shortcut Widget) ---
w(f"{JAVA}/RealmeWalletWidgetProvider.java", """
package com.realmewallet.vault;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

public class RealmeWalletWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] appWidgetIds) {
        int activeQrCount = loadActiveQrCount(ctx);
        for (int id : appWidgetIds) {
            RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_launcher_1x1);
            rv.setViewVisibility(R.id.iv_qr_active_dot, activeQrCount > 0 ? View.VISIBLE : View.GONE);
            rv.setTextViewText(R.id.tv_widget_label, activeQrCount > 0 ? "QR Ready" : "Wallet");

            Intent launch = new Intent(ctx, MainActivity.class);
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pi = PendingIntent.getActivity(
                ctx,
                401,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            rv.setOnClickPendingIntent(R.id.widget_root, pi);
            mgr.updateAppWidget(id, rv);
        }
    }

    private static int loadActiveQrCount(Context ctx) {
        try {
            String raw = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE)
                .getString("rw_active_qr_count", "0");
            return Integer.parseInt(raw != null ? raw.trim() : "0");
        } catch (Exception e) {
            return 0;
        }
    }

    public static void updateAll(Context ctx) {
        Context app = ctx.getApplicationContext();
        AppWidgetManager mgr = AppWidgetManager.getInstance(app);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(app, RealmeWalletWidgetProvider.class));
        if (ids == null || ids.length == 0) return;
        Intent i = new Intent(app, RealmeWalletWidgetProvider.class);
        i.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        app.sendBroadcast(i);
    }
}
""")

# --- 5. Harden AndroidManifest.xml (Air-Gap, allowBackup=false, HIDE_OVERLAY_WINDOWS, Share Sheet, DigiLocker Query, 1x1 Widget) ---
mp = f"{BASE}/AndroidManifest.xml"
m = open(mp, encoding="utf-8").read()

# Ensure xmlns:tools is declared on <manifest>
if 'xmlns:tools=' not in m:
    m = m.replace(
        '<manifest ',
        '<manifest xmlns:tools="http://schemas.android.com/tools" ',
        1
    )

# Force allowBackup="false"
if 'android:allowBackup="true"' in m:
    m = m.replace('android:allowBackup="true"', 'android:allowBackup="false"')
elif 'android:allowBackup=' not in m:
    m = m.replace('<application', '<application android:allowBackup="false"', 1)

# Strip INTERNET permission cleanly so app is strictly air-gapped at OS level
m = re.sub(r'<uses-permission\s+android:name="android\.permission\.INTERNET"\s*/>', '', m)

security_block = """
    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
    <uses-permission android:name="android.permission.HIDE_OVERLAY_WINDOWS" />

    <queries>
        <package android:name="com.digilocker.android" />
        <package android:name="com.phonepe.app" />
        <package android:name="com.google.android.apps.nbu.paisa.user" />
        <package android:name="net.one97.paytm" />
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="https" />
        </intent>
    </queries>
"""

if 'tools:node="remove"' not in m:
    m = m.replace('</manifest>', security_block + '\n</manifest>')

# Ensure singleTask launchMode and ACTION_SEND intent filters on MainActivity
if 'android:launchMode="singleTask"' not in m:
    if 'android:launchMode=' in m:
        m = re.sub(r'android:launchMode="[^"]+"', 'android:launchMode="singleTask"', m, count=1)
    else:
        m = m.replace('.MainActivity"', '.MainActivity" android:launchMode="singleTask"', 1)

share_filters = """
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/pdf" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
"""

if 'android.intent.action.SEND' not in m:
    m = m.replace('</activity>', share_filters + '        </activity>', 1)

# Register 1x1 Home-Screen Widget
widget_receiver = """
        <receiver
            android:name=".RealmeWalletWidgetProvider"
            android:exported="true"
            android:label="@string/widget_launcher_1x1_label">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/widget_launcher_1x1_info" />
        </receiver>
"""

if 'RealmeWalletWidgetProvider' not in m:
    m = m.replace('</application>', widget_receiver + '    </application>')

w(mp, m)
print("OK: Injected Realme Wallet native security, share receiver, PDF renderer, icon & 1x1 widget.")
