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

  private boolean animasi;
  private GradientDrawable latarBulat(int warna, int r) { GradientDrawable d = new GradientDrawable(); d.setColor(warna); d.setCornerRadius(dp(r)); return d; }
  private TextView tulis(String isi, int sp, boolean tebal) {
    TextView t = new TextView(getContext());
    t.setText(isi); t.setTextColor(Color.parseColor(teks)); t.setTextSize(sp);
    t.setSingleLine(true); t.setEllipsize(android.text.TextUtils.TruncateAt.END);
    if (tebal) t.setTypeface(Typeface.DEFAULT_BOLD);
    return t;
  }
  private void tombol(LinearLayout baris, int ikon, String aksi, boolean utama) {
    ImageButton b = new ImageButton(getContext());
    b.setImageResource(ikon); b.setColorFilter(utama ? Color.parseColor(w1) : Color.parseColor(teks));
    b.setBackground(latarBulat(utama ? Color.parseColor(teks) : Color.TRANSPARENT, 28));
    b.setContentDescription(aksi);
    b.setOnClickListener(v -> notifyListeners("aksi", new JSObject().put("nama", aksi)));
    LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(52), dp(52)); p.setMargins(dp(14), 0, dp(14), 0);
    baris.addView(b, p);
  }
  private void ganti() { lebar = !lebar; animasi = true; gambar(); }

  private void gambar() {
    buang();
    if (!latar || judul == null || Build.VERSION.SDK_INT < 26 || !izin()) return;
    LinearLayout b = new LinearLayout(getContext());
    b.setOrientation(LinearLayout.VERTICAL);
    GradientDrawable g = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[] { Color.parseColor(w1), Color.parseColor(w2) });
    g.setCornerRadius(dp(lebar ? 32 : 24)); g.setStroke(dp(1), 0x33888888); b.setBackground(g); b.setElevation(dp(8));
    b.setPadding(dp(14), dp(lebar ? 14 : 7), dp(14), dp(lebar ? 12 : 7));
    LinearLayout atas = new LinearLayout(getContext()); atas.setGravity(Gravity.CENTER_VERTICAL);
    ImageView logo = new ImageView(getContext()); logo.setImageDrawable(getContext().getApplicationInfo().loadIcon(getContext().getPackageManager()));
    int s = dp(lebar ? 48 : 26); atas.addView(logo, new LinearLayout.LayoutParams(s, s));
    logo.setOnClickListener(v -> getContext().startActivity(getContext().getPackageManager().getLaunchIntentForPackage(getContext().getPackageName()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)));
    LinearLayout nama = new LinearLayout(getContext()); nama.setOrientation(LinearLayout.VERTICAL); nama.setPadding(dp(12), 0, dp(12), 0);
    nama.addView(tulis(judul, lebar ? 17 : 14, true));
    if (lebar) { TextView k = tulis(main ? "Murottal \u2022 sedang diputar" : "Murottal \u2022 dijeda", 12, false); k.setAlpha(.65f); nama.addView(k); }
    atas.addView(nama, new LinearLayout.LayoutParams(lebar ? 0 : -2, -2, lebar ? 1 : 0));
    if (!lebar) { TextView n = tulis(main ? "\u25CF" : "\u25CB", 12, false); n.setTextColor(0xFF2ECC71); atas.addView(n); }
    atas.setOnClickListener(v -> ganti());
    b.addView(atas, new LinearLayout.LayoutParams(lebar ? -1 : -2, -2));
    if (lebar) {
      LinearLayout k = new LinearLayout(getContext()); k.setGravity(Gravity.CENTER); k.setPadding(0, dp(10), 0, 0);
      tombol(k, android.R.drawable.ic_media_previous, "mundur", false);
      tombol(k, main ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, "jeda", true);
      tombol(k, android.R.drawable.ic_media_next, "maju", false);
      b.addView(k, new LinearLayout.LayoutParams(-1, -2));
    }
    if (animasi) { b.setAlpha(0f); b.setScaleX(.85f); b.setScaleY(.85f); b.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(220).start(); animasi = false; }
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(lebar ? dp(320) : -2, -2, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, PixelFormat.TRANSLUCENT);
    p.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL; p.y = dp(6);
    wm().addView(b, p); kapsul = b;
  }
}
