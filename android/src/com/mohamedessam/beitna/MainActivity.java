package com.mohamedessam.beitna;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** تطبيق بيتنا: شاشة واحدة بتفتح اللعبة الأصلية من عنوانها، وملفات اللعبة جوه التطبيق بتتنقل للحفظ أول مرة. */
public class MainActivity extends Activity {
  static final String HOST = "mohamedessam1574.github.io", HOME = "https://" + HOST + "/beitna/", APP = "/beitna/__app/", TAG = "BEITNA";
  FrameLayout root; WebView web; View offline;
  SharedPreferences sp; boolean seeding; long away, backT; int crashes; long crashT;
  PermissionRequest micReq; ValueCallback<Uri[]> fileCb;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    sp = getSharedPreferences("app", 0);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    root = new FrameLayout(this); root.setBackgroundColor(0xff1d2b3a); setContentView(root);
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      // الكيبورد بيزق اللعبة لفوق بدل ما يغطي الشات
      root.setOnApplyWindowInsetsListener((v, i) -> { Insets k = i.getInsets(WindowInsets.Type.ime()); v.setPadding(0, 0, 0, k.bottom); return i; });
    }
    full(); make(); open();
  }
  void full() {
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }

  void make() {
    web = new WebView(this); web.setBackgroundColor(0xff1d2b3a); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
    web.setOnLongClickListener(v -> { WebView.HitTestResult h = web.getHitTestResult(); return h == null || h.getType() != WebView.HitTestResult.EDIT_TEXT_TYPE; });
    root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " BeitnaApp/1");
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
    web.addJavascriptInterface(new Bridge(), "BeitnaNative");
    web.setWebViewClient(new Client()); web.setWebChromeClient(new Chrome());
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & 2) != 0);
  }
  void open() {
    String tu = (getApplicationInfo().flags & 2) != 0 ? getIntent().getStringExtra("url") : null; if (tu != null) { web.loadUrl(tu); return; }
    int t = sp.getInt("seedTries", 0);
    if (!sp.getBoolean("seeded", false) && t < 2) {
      sp.edit().putInt("seedTries", t + 1).apply(); seeding = true;
      String q = testQ();
      web.loadUrl("https://" + HOST + APP + "seed.html" + (q == null ? "" : "#" + q));
      root.postDelayed(() -> { if (seeding) { seeding = false; home(); } }, 60000);
    } else home();
  }
  String testQ() { return (getApplicationInfo().flags & 2) != 0 ? getIntent().getStringExtra("q") : null; }   // للتجربة بس
  void home() {
    String q = testQ();
    web.loadUrl(HOME + (q == null ? "" : q));
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); away = SystemClock.elapsedRealtime(); }
  @Override protected void onResume() {
    super.onResume(); web.onResume(); full();
    // رجع بعد غياب طويل: بنفتح الصفحة من جديد عشان ينزل آخر تحديث
    if (away > 0 && !seeding && SystemClock.elapsedRealtime() - away > 30 * 60000L) { clearOffline(); home(); }
    away = 0;
  }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() {
    long n = SystemClock.elapsedRealtime();
    if (n - backT < 2500) { moveTaskToBack(true); return; }
    backT = n; Toast.makeText(this, "دوس رجوع تاني عشان تخرج", Toast.LENGTH_SHORT).show();
  }

  class Bridge {
    @JavascriptInterface public void msg(String m) {
      Log.i(TAG, m);
      if (m.startsWith("done:")) { sp.edit().putBoolean("seeded", true).apply(); seeding = false; }
      if (m.startsWith("fail:")) seeding = false;
    }
    @JavascriptInterface public void copy(String t) { runOnUiThread(() -> ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("بيتنا", t))); }
    @JavascriptInterface public void share(String t) {
      runOnUiThread(() -> { try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)); } catch (Exception e) { Log.w(TAG, e); } });
    }
  }

  class Client extends WebViewClient {
    // ملفات اللعبة اللي جوه التطبيق
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl(); String p = u.getPath();
      if (!HOST.equals(u.getHost()) || p == null || !p.startsWith(APP)) return null;
      Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
      try {
        InputStream in = getAssets().open("seed/" + p.substring(APP.length()));
        return p.endsWith(".html") ? new WebResourceResponse("text/html", "utf-8", 200, "OK", h, in) : new WebResourceResponse("application/octet-stream", null, 200, "OK", h, in);
      } catch (Exception e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0])); }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (!r.isForMainFrame() || HOST.equals(r.getUrl().getHost())) return false;
      out(r.getUrl()); return true;
    }
    @Override public void onPageFinished(WebView v, String u) {
      Log.i(TAG, "finish " + u);
      if (u.startsWith(HOME)) v.evaluateJavascript("if(!navigator.share)navigator.share=function(d){BeitnaNative.share([d.text,d.url].filter(Boolean).join('\\n'));return Promise.resolve()};if(navigator.clipboard)navigator.clipboard.writeText=function(t){BeitnaNative.copy(String(t));return Promise.resolve()}", null);
    }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (r.isForMainFrame()) { Log.i(TAG, "failp " + e.getErrorCode()); showOffline("مفيش نت، واللعبة محتاجة نت عشان تفتح."); }
    }
    // الموبايل قفل اللعبة من ورا (ذاكرة): بنفتحها تاني، واللعبة نفسها بترجّعه البيت
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      Log.i(TAG, "terminated"); long n = SystemClock.elapsedRealtime(); crashes = n - crashT < 120000 ? crashes + 1 : 1; crashT = n;
      root.removeView(web); web.destroy(); make();
      if (crashes > 3) { crashes = 0; showOffline("اللعبة قفلت كذا مرة ورا بعض. اقفل التطبيقات التانية وجرّب تاني."); } else home();
      return true;
    }
  }
  class Chrome extends WebChromeClient {
    @Override public void onPermissionRequest(PermissionRequest q) {
      runOnUiThread(() -> {
        boolean mic = false; for (String r : q.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) mic = true;
        if (!mic || !HOST.equals(q.getOrigin().getHost())) { q.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return; }
        micReq = q; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7);
      });
    }
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (fileCb != null) fileCb.onReceiveValue(null);
      fileCb = cb;
      try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), 8); }
      catch (ActivityNotFoundException e) { fileCb = null; return false; }
      return true;
    }
    @Override public boolean onConsoleMessage(ConsoleMessage m) { if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.i(TAG, "js " + m.message()); return true; }
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
    if (c != 7 || micReq == null) return;
    if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) micReq.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
    else { micReq.deny(); Toast.makeText(this, "المايك مقفول للتطبيق. افتحه من إعدادات الموبايل > التطبيقات > بيتنا", Toast.LENGTH_LONG).show(); }
    micReq = null;
  }
  @Override protected void onActivityResult(int c, int r, Intent d) {
    if (c != 8 || fileCb == null) return;
    fileCb.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); fileCb = null;
  }
  void out(Uri u) { try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { Log.w(TAG, e); } }

  void clearOffline() { if (offline != null) { root.removeView(offline); offline = null; } }
  void showOffline(String t) {
    clearOffline(); float k = getResources().getDisplayMetrics().density;
    LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(0xff1d2b3a); l.setPadding((int) (36 * k), 0, (int) (36 * k), 0); l.setClickable(true);
    TextView v = new TextView(this); v.setText(t); v.setTextColor(Color.WHITE); v.setTextSize(18); v.setGravity(Gravity.CENTER);
    Button b = new Button(this); b.setText("جرّب تاني"); b.setTextSize(18); b.setTextColor(Color.WHITE); b.setBackgroundColor(0xffe2574c);
    b.setOnClickListener(x -> { clearOffline(); home(); });
    LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, (int) (52 * k)); p.topMargin = (int) (22 * k);
    l.addView(v); l.addView(b, p); offline = l; root.addView(l, new FrameLayout.LayoutParams(-1, -1));
  }
}
