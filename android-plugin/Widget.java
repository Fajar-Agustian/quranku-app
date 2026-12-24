package id.belajar.quranku;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.*;
import android.widget.RemoteViews;
import org.json.*;
import java.text.SimpleDateFormat;
import java.util.*;

// Widget digambar sendiri (Canvas) agar sama dengan warna dan gaya aplikasi.
public class Widget extends AppWidgetProvider {
  public static class Sholat extends Widget {}
  public static class Streak extends Widget {}
  public static class Baca extends Widget {}
  public static class Ringkas extends Widget {}
  static final Class<?>[] SEMUA = { Sholat.class, Streak.class, Baca.class, Ringkas.class };

  static void segarkan(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    for (Class<?> k : SEMUA) for (int id : m.getAppWidgetIds(new ComponentName(c, k))) gambar(c, m, id, k);
  }
  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) gambar(c, m, id, getClass()); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { gambar(c, m, id, getClass()); }

  static int warna(JSONObject d, String k, String awal) {
    try { return Color.parseColor(d.optString(k, awal)); } catch (Exception e) { return Color.parseColor(awal); }
  }
  static String hari(int geser) {
    Calendar k = Calendar.getInstance(); k.add(Calendar.DATE, geser);
    return k.get(Calendar.YEAR) + "-" + (k.get(Calendar.MONTH) + 1) + "-" + k.get(Calendar.DATE);
  }
  static String jam(long t) { return new SimpleDateFormat("HH.mm", Locale.US).format(new Date(t)); }

  static void gambar(Context c, AppWidgetManager m, int id, Class<?> jenis) {
    JSONObject d;
    try { d = new JSONObject(c.getSharedPreferences("widget", 0).getString("data", "{}")); } catch (Exception e) { d = new JSONObject(); }
    Bundle o = m.getAppWidgetOptions(id);
    boolean tegak = c.getResources().getConfiguration().orientation == 1;
    int w = o.getInt(tegak ? AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0);
    int h = o.getInt(tegak ? AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0);
    w = Math.max(110, Math.min(w == 0 ? 160 : w, 420)); h = Math.max(50, Math.min(h == 0 ? 110 : h, 420));
    float sk = Math.min(c.getResources().getDisplayMetrics().density, 2f);
    // Widget Streak diputar 8 bingkai (ViewFlipper); ketajaman dibatasi agar total gambar tetap kecil.
    int bingkai = jenis == Streak.class ? 8 : 1;
    sk = Math.min(sk, (float) Math.sqrt(4_000_000.0 / (4.0 * w * h * bingkai)));
    RemoteViews v = new RemoteViews(c.getPackageName(), bingkai > 1 ? R.layout.widget_hidup : R.layout.widget);
    int[] slot = { R.id.f0, R.id.f1, R.id.f2, R.id.f3, R.id.f4, R.id.f5, R.id.f6, R.id.f7 };
    String rute = "beranda";
    for (int f = 0; f < bingkai; f++) {
      Bitmap b = Bitmap.createBitmap((int) (w * sk), (int) (h * sk), Bitmap.Config.ARGB_8888);
      Kanvas g = new Kanvas(c, b, sk, d, w, h);
      g.fase = (float) (2 * Math.PI * f / 8);
      g.kotak(w, h);
      if (jenis == Sholat.class) { g.sholat(); rute = "sholat"; }
      else if (jenis == Streak.class) { g.streak(); rute = "streak"; }
      else if (jenis == Baca.class) { g.baca(0, h); rute = d.optString("rute", "beranda"); }
      else g.ringkas();
      v.setImageViewBitmap(bingkai > 1 ? slot[f] : R.id.gambar, b);
    }
    Intent i = new Intent(c, MainActivity.class).putExtra("rute", rute).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    v.setOnClickPendingIntent(bingkai > 1 ? R.id.putar : R.id.gambar, PendingIntent.getActivity(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    m.updateAppWidget(id, v);
    jadwal(c, d);
  }

  // Segarkan otomatis tepat saat masuk waktu sholat berikutnya.
  static void jadwal(Context c, JSONObject d) {
    JSONArray a = d.optJSONArray("sholat");
    for (int i = 0; a != null && i < a.length(); i++) {
      long t = a.optJSONArray(i).optLong(1);
      if (t <= System.currentTimeMillis()) continue;
      AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
      Intent x = new Intent(c, Sholat.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
        .putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, Sholat.class)));
      PendingIntent p = PendingIntent.getBroadcast(c, 77, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
      if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExact(AlarmManager.RTC, t + 1000, p);
      else am.set(AlarmManager.RTC, t + 1000, p);
      return;
    }
  }
  @Override public void onReceive(Context c, Intent i) {
    super.onReceive(c, i);
    if (AppWidgetManager.ACTION_APPWIDGET_UPDATE.equals(i.getAction())) segarkan(c);
  }

  // Gaya daftar chat: judul tebal, baris berikon bulat bercincin, garis tipis.
  static class Kanvas {
    final Canvas k; final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); final JSONObject d; final float w, h;
    final int bg, teks, redup, kartu, aksen;
    float fase;
    Kanvas(Context c, Bitmap b, float sk, JSONObject data, float lebar, float tinggi) {
      k = new Canvas(b); k.scale(sk, sk); d = data; w = lebar; h = tinggi;
      bg = warna(d, "bg", "#0b0b0b"); teks = warna(d, "teks", "#ffffff"); redup = warna(d, "redup", "#8e8e93");
      kartu = warna(d, "kartu", "#1f1f21"); aksen = warna(d, "aksen", "#1FA855");
    }
    void kotak(float lebar, float tinggi) { p.setColor(bg); k.drawRoundRect(0, 0, lebar, tinggi, 24, 24, p); }
    float tulis(String s, float x, float y, float ukuran, int isi, boolean tebal, float maks) {
      p.setStyle(Paint.Style.FILL); p.setShader(null); p.setColor(isi); p.setTextSize(ukuran);
      p.setTypeface(Typeface.create("sans-serif", tebal ? Typeface.BOLD : Typeface.NORMAL));
      float l = p.measureText(s); if (l > maks) { p.setTextSize(ukuran * maks / l); l = maks; }
      k.drawText(s, x, y, p); return l;
    }
    void kanan(String s, float y, float ukuran, int isi) {
      p.setTextAlign(Paint.Align.RIGHT); tulis(s, w - 14, y, ukuran, isi, false, w * .35f); p.setTextAlign(Paint.Align.LEFT);
    }
    void bulat(float x, float y, float r, boolean cincin) {
      p.setShader(null); p.setStyle(Paint.Style.FILL); p.setColor(kartu); k.drawCircle(x, y, r, p);
      if (!cincin) return;
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2.5f); p.setColor(aksen); k.drawCircle(x, y, r + 2, p); p.setStyle(Paint.Style.FILL);
    }
    void cincinNyala(float x, float y, float r) {
      if (!sudah()) return;
      int luar = warna(d, "api", "#f5a800"), muda = warna(d, "api2", "#ffd84d");
      SweepGradient s = new SweepGradient(x, y, new int[] { luar, muda, Color.WHITE, luar }, new float[] { 0, .45f, .6f, 1 });
      Matrix m = new Matrix(); m.setRotate((float) Math.toDegrees(fase), x, y); s.setLocalMatrix(m);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3); p.setColor(Color.BLACK); p.setShader(s); k.drawCircle(x, y, r + 2, p);
      p.setShader(null); p.setStyle(Paint.Style.FILL);
    }
    // jenis ikon: 0 jam, 1 api, 2 nomor surah
    void baris(float y, float t, int jenis, String judul, String sub, String ket, boolean aktif, boolean garis) {
      float u = Math.min(1f, t / 58f), r = 20 * u, cx = 14 + r, cy = y + t / 2, x = cx + r + 12;
      bulat(cx, cy, r, aktif);
      if (jenis == 0) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2 * u); p.setColor(aktif ? aksen : redup);
        k.drawCircle(cx, cy, r * .5f, p); k.drawLine(cx, cy, cx, cy - r * .3f, p); k.drawLine(cx, cy, cx + r * .24f, cy, p); p.setStyle(Paint.Style.FILL);
      } else if (jenis == 1) { cincinNyala(cx, cy, r); api(cx, cy, r * 1.5f); }
      else {
        p.setTextAlign(Paint.Align.CENTER);
        tulis(d.optString("rute", "1/1").split("/")[0].replace("beranda", "1"), cx, cy + 5 * u, 14 * u, teks, true, r * 1.6f);
        p.setTextAlign(Paint.Align.LEFT);
      }
      float sisa = w - x - (w >= 200 ? 76 : 10);
      tulis(judul, x, cy - 2 * u, 16 * u, teks, true, sisa);
      tulis(sub, x, cy + 15 * u, 12.5f * u, redup, false, sisa);
      if (w >= 200) kanan(ket, cy - 2 * u, 12 * u, aktif ? aksen : redup);
      if (garis) { p.setColor(redup); p.setAlpha(45); k.drawRect(x, y + t - .7f, w, y + t, p); p.setAlpha(255); }
    }
    JSONArray jadwalSholat() { JSONArray a = d.optJSONArray("sholat"); return a == null ? new JSONArray() : a; }
    int berikut() {
      JSONArray a = jadwalSholat();
      for (int i = 0; i < a.length(); i++) if (!a.optJSONArray(i).optString(0).equals("Terbit") && a.optJSONArray(i).optLong(1) > System.currentTimeMillis()) return i;
      return -1;
    }
    void barisSholat(float y, float t, int i, boolean pertama, boolean garis) {
      JSONArray e = jadwalSholat().optJSONArray(i);
      if (e == null) { baris(y, t, 0, "Jadwal sholat", "Buka Quranku", "", false, garis); return; }
      baris(y, t, 0, e.optString(0) + (w < 200 ? " " + jam(e.optLong(1)) : ""), pertama ? "Berikutnya · " + d.optString("kota") : "Akan datang", jam(e.optLong(1)), pertama, garis);
    }
    void sholat() {
      int n = berikut();
      if (h < 110 || n < 0) { barisSholat(0, h, n, true, false); return; }
      tulis("Sholat", 14, 34, 24, teks, true, w - 28);
      int muat = Math.max(1, (int) ((h - 46) / 48)), ada = 0;
      float t = Math.min(58, (h - 50) / muat);
      for (int i = n; i < jadwalSholat().length() && ada < muat; i++) {
        if (jadwalSholat().optJSONArray(i).optString(0).equals("Terbit")) continue;
        barisSholat(46 + t * ada, t, i, ada == 0, ada < muat - 1); ada++;
      }
    }
    boolean sudah() { return d.optString("akhirHari").equals(hari(0)); }
    int runtun() { return sudah() || d.optString("akhirHari").equals(hari(-1)) ? d.optInt("streak") : 0; }
    void api(float cx, float cy, float tinggi) {
      Path f = new Path();
      f.moveTo(54, 4); f.cubicTo(58, 22, 70, 30, 76, 43); f.cubicTo(78, 39, 79, 35, 78, 30);
      f.cubicTo(89, 43, 93, 59, 91, 74); f.cubicTo(88, 99, 72, 114, 50, 114); f.cubicTo(28, 114, 11, 98, 10, 75);
      f.cubicTo(9, 60, 16, 47, 24, 39); f.cubicTo(24, 47, 27, 53, 32, 55); f.cubicTo(28, 34, 42, 22, 54, 4); f.close();
      Path dalam = new Path();
      dalam.moveTo(52, 58); dalam.cubicTo(62, 76, 76, 80, 76, 93); dalam.cubicTo(76, 114, 28, 114, 28, 93); dalam.cubicTo(28, 80, 44, 76, 52, 58); dalam.close();
      int luar = warna(d, "api", "#f5a800"), muda = warna(d, "api2", "#ffd84d"), a = sudah() ? 255 : 110;
      boolean hidup = sudah();
      float goyang = hidup ? (float) Math.sin(fase) : 0, denyut = hidup ? (float) Math.sin(2 * fase) : 0;
      if (hidup) { // cahaya berdenyut di belakang api
        float jari = tinggi * (.78f + .07f * denyut);
        p.setColor(Color.BLACK); p.setShader(new RadialGradient(cx, cy, jari, new int[] { (luar & 0xFFFFFF) | 0xB0000000, (luar & 0xFFFFFF) | 0x50000000, luar & 0xFFFFFF }, new float[] { 0, .55f, 1 }, Shader.TileMode.CLAMP));
        k.drawCircle(cx, cy, jari, p); p.setShader(null);
      }
      k.save(); k.translate(cx, cy); k.scale(tinggi / 118, tinggi / 118); k.translate(-51, -59);
      // lidah api bergoyang dari pangkalnya
      k.translate(51, 114); k.skew(.07f * goyang, 0); k.scale(1 - .03f * denyut, 1 + .05f * denyut); k.translate(-51, -114);
      p.setColor(Color.BLACK); p.setAlpha(a); p.setShader(new LinearGradient(0, 40, 0, 114, luar, muda, Shader.TileMode.CLAMP)); k.drawPath(f, p);
      p.setShader(null); p.setColor(muda); p.setAlpha(a);
      k.save(); k.translate(52, 108); k.skew(-.1f * goyang, 0); k.scale(1, 1 - .08f * denyut); k.translate(-52, -108); k.drawPath(dalam, p); k.restore();
      p.setColor(Color.WHITE); p.setAlpha(a * 9 / 10); k.drawOval(42, 92 - 4 * denyut, 62, 110, p);
      k.restore(); p.setAlpha(255);
      if (!hidup) return;
      for (int i = 0; i < 5; i++) { // percikan naik
        float naik = (fase / 6.2832f + i * .2f) % 1f;
        float x = cx + tinggi * ((i - 2) * .17f + .05f * (float) Math.sin(fase + i));
        p.setColor(muda); p.setAlpha((int) (255 * (1 - naik)));
        k.drawCircle(x, cy + tinggi * (.25f - .85f * naik), tinggi * .028f * (1.3f - naik), p);
      }
      p.setAlpha(255);
    }
    void barisStreak(float y, float t, boolean garis) {
      baris(y, t, 1, runtun() + " hari", d.optString("tingkat"), sudah() ? "Hari ini ✓" : "Belum baca", sudah(), garis);
    }
    void streak() {
      if (h < 110) { barisStreak(0, h, false); return; }
      if (w < 220) {
        float r = Math.min(w, h - 52) * .34f, cy = 14 + r;
        bulat(w / 2, cy, r, true); cincinNyala(w / 2, cy, r); api(w / 2, cy, r * 1.45f);
        p.setTextAlign(Paint.Align.CENTER);
        tulis(runtun() + " hari", w / 2, cy + r + 26, 19, teks, true, w - 16);
        tulis(d.optString("tingkat"), w / 2, cy + r + 42, 12, redup, false, w - 16);
        p.setTextAlign(Paint.Align.LEFT); return;
      }
      tulis("Streak", 14, 34, 24, teks, true, w - 28);
      boolean pekan = h >= 150;
      barisStreak(42, Math.min(64, h - (pekan ? 90 : 46)), false);
      if (!pekan) return;
      JSONArray a = d.optJSONArray("pekan"); String dibaca = a == null ? "" : a.toString();
      for (int i = 0; i < 7; i++) {
        float cx = 14 + (w - 28) / 7 * (i + .5f), cy = h - 24;
        boolean ya = dibaca.contains("\"" + hari(i - 6) + "\"");
        bulat(cx, cy, 10, false);
        if (ya) { p.setColor(aksen); k.drawCircle(cx, cy, 10, p); tulis("✓", cx - 4.5f, cy + 4, 11, Color.WHITE, true, 11); }
      }
    }
    void baca(float y, float t) {
      baris(y, t, 2, d.optString("surah", "Mulai membaca"), "✓✓ " + d.optString("ayat", ""), "Lanjutkan", true, false);
      if (w < 200) return;
      float cy = y + t / 2 + Math.min(1f, t / 58f) * 13;
      p.setColor(aksen); k.drawCircle(w - 23, cy, 9, p); tulis("▶", w - 26, cy + 3.5f, 9, Color.WHITE, false, 9);
    }
    void ringkas() {
      float atas = h >= 190 ? 46 : 0, t = Math.min(64, (h - atas - 4) / 3);
      if (atas > 0) tulis("Quranku", 14, 34, 24, teks, true, w - 28);
      barisSholat(atas, t, berikut(), true, true); barisStreak(atas + t, t, true); baca(atas + 2 * t, t);
    }
  }
}
