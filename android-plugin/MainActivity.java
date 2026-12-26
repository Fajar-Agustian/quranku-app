package id.belajar.quranku;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) { registerPlugin(AdzanPlugin.class); registerPlugin(UnduhPlugin.class); registerPlugin(KunciPlugin.class); registerPlugin(PulauPlugin.class); registerPlugin(BicaraPlugin.class); registerPlugin(IkonPlugin.class); super.onCreate(b); pasangInset(); pasangWidget(b); }

  private String ruteWidget = "";
  private static String aman(Intent i) { String r = i.getStringExtra("rute"); return r != null && r.matches("[a-z0-9/]+") ? r : ""; }
  private void pasangWidget(Bundle b) {
    if (b == null) ruteWidget = aman(getIntent());
    getBridge().getWebView().addJavascriptInterface(new Object() {
      @JavascriptInterface public void simpan(String json) {
        getSharedPreferences("widget", 0).edit().putString("data", json).apply();
        runOnUiThread(() -> Widget.segarkan(getApplicationContext()));
      }
      @JavascriptInterface public String rute() { String r = ruteWidget; ruteWidget = ""; return r; }
    }, "WidgetHP");
  }
  @Override protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    String r = aman(i);
    if (!r.isEmpty()) getBridge().getWebView().evaluateJavascript("location.hash='#/" + r + "'", null);
  }

  // Ukur status bar, navigasi, dan notch HP, lalu kirim ke CSS
  private volatile String nilaiInset = "";
  private void pasangInset() {
    final WebView web = getBridge().getWebView();
    web.addJavascriptInterface(new Object() { @JavascriptInterface public String nilai() { return nilaiInset; } }, "InsetHP");
    View akar = findViewById(android.R.id.content);
    ViewCompat.setOnApplyWindowInsetsListener(akar, (v, w) -> {
      Insets s = w.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
      int kibor = w.getInsets(WindowInsetsCompat.Type.ime()).bottom;
      float d = getResources().getDisplayMetrics().density;
      v.setPadding(0, 0, 0, kibor); // layar mengecil saat keyboard muncul
      float bawah = kibor > 0 ? 0 : s.bottom / d;
      nilaiInset = s.top / d + "," + bawah + "," + s.left / d + "," + s.right / d;
      String jsInset = "(function(e){"
        + atur("top", s.top / d) + atur("bottom", bawah)
        + atur("left", s.left / d) + atur("right", s.right / d)
        + "})(document.documentElement.style)";
      web.evaluateJavascript(jsInset, null);
      return WindowInsetsCompat.CONSUMED;
    });
    ViewCompat.requestApplyInsets(akar);
  }
  private String atur(String sisi, float px) { return "e.setProperty('--safe-area-inset-" + sisi + "','" + px + "px');"; }
}
