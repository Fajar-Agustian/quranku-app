package id.belajar.quranku;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Kapsul di atas aplikasi lain, hanya tampil saat Quranku di latar. */
@CapacitorPlugin(name = "Pulau")
public class PulauPlugin extends Plugin {
  private View kapsul;
  private String judul, w1, w2, teks;
  private boolean main, latar, lebar;

  private boolean izin() { return Settings.canDrawOverlays(getContext()); }
  @PluginMethod public void status(PluginCall c) { c.resolve(new JSObject().put("izin", izin())); }
  @PluginMethod public void bukaIzin(PluginCall c) {
    getContext().startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    c.resolve();
  }
  @PluginMethod public void atur(PluginCall c) {
    judul = c.getString("judul"); main = Boolean.TRUE.equals(c.getBoolean("main"));
    w1 = c.getString("warna1"); w2 = c.getString("warna2"); teks = c.getString("teks");
    getActivity().runOnUiThread(this::gambar); c.resolve();
  }
  @PluginMethod public void sembunyi(PluginCall c) { judul = null; getActivity().runOnUiThread(this::buang); c.resolve(); }
  @Override protected void handleOnPause() { latar = true; gambar(); }
  @Override protected void handleOnResume() { latar = false; buang(); }
  @Override protected void handleOnDestroy() { buang(); }

  private WindowManager wm() { return (WindowManager) getContext().getSystemService(Context.WINDOW_SERVICE); }
  private void buang() { if (kapsul != null) { wm().removeView(kapsul); kapsul = null; } }
  private int dp(int n) { return Math.round(n * getContext().getResources().getDisplayMetrics().density); }

  private TextView tulis(LinearLayout baris, String isi, String aksi) {
    TextView t = new TextView(getContext());
    t.setText(isi); t.setTextColor(Color.parseColor(teks)); t.setPadding(dp(10), dp(8), dp(10), dp(8));
    t.setSingleLine(true); t.setMaxWidth(dp(180));
    t.setOnClickListener(v -> {
      if (aksi == null) { lebar = !lebar; gambar(); }
      else notifyListeners("aksi", new JSObject().put("nama", aksi));
    });
    baris.addView(t); return t;
  }

  private void gambar() {
    buang();
    if (!latar || judul == null || Build.VERSION.SDK_INT < 26 || !izin()) return;
    LinearLayout b = new LinearLayout(getContext());
    GradientDrawable g = new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, new int[] { Color.parseColor(w1), Color.parseColor(w2) });
    g.setCornerRadius(dp(30)); b.setBackground(g); b.setPadding(dp(8), 0, dp(8), 0);
    tulis(b, judul, null);
    if (lebar) { tulis(b, "Sebelum", "mundur"); tulis(b, main ? "Jeda" : "Putar", "jeda"); tulis(b, "Lanjut", "maju"); }
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(-2, -2, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT);
    p.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL; p.y = dp(6);
    wm().addView(b, p); kapsul = b;
  }
}
