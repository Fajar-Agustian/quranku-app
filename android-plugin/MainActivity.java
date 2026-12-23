package id.belajar.quranku;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) { registerPlugin(UnduhPlugin.class); registerPlugin(KunciPlugin.class); registerPlugin(PulauPlugin.class); super.onCreate(b); pasangInset(); }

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
