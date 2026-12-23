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
    Bitmap b = Bitmap.createBitmap((int) (w * sk), (int) (h * sk), Bitmap.Config.ARGB_8888);
    Kanvas g = new Kanvas(c, b, sk, d, w, h);
    String rute = "beranda";
    if (jenis == Sholat.class) { g.sholat(0, h, true); rute = "sholat"; }
    else if (jenis == Streak.class) { g.streak(0, h); rute = "streak"; }
    else if (jenis == Baca.class) { g.baca(0, h); rute = d.optString("rute", "beranda"); }
    else {
      g.kotak(0, 0, w, h, g.bg);
      if (h < 200) { g.sholat(0, h, false); }
      else { g.sholat(0, h * .48f, false); g.streak(h * .48f + 6, h * .3f - 6); g.baca(h * .78f + 6, h * .22f - 6); }
    }
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
    v.setImageViewBitmap(R.id.gambar, b);
    Intent i = new Intent(c, MainActivity.class).putExtra("rute", rute).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    v.setOnClickPendingIntent(R.id.gambar, PendingIntent.getActivity(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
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

  static class Kanvas {
    final Canvas k; final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); final JSONObject d; final float w, h;
    final int bg, teks, redup, kartu, aksen;
    Kanvas(Context c, Bitmap b, float sk, JSONObject data, float lebar, float tinggi) {
      k = new Canvas(b); k.scale(sk, sk); d = data; w = lebar; h = tinggi;
      bg = warna(d, "bg", "#ffffff"); teks = warna(d, "teks", "#0a0a0a"); redup = warna(d, "redup", "#6d6d72");
      kartu = warna(d, "kartu", "#f1f1f3"); aksen = warna(d, "aksen", "#1FA855");
    }
    void kotak(float x, float y, float lebar, float tinggi, int isi) {
      p.setShader(null); p.setColor(isi); k.drawRoundRect(x, y, x + lebar, y + tinggi, 22, 22, p);
    }
    void tulis(String s, float x, float y, float ukuran, int isi, boolean tebal, float maks) {
      p.setShader(null); p.setColor(isi); p.setTextSize(ukuran);
      p.setTypeface(Typeface.create("sans-serif", tebal ? Typeface.BOLD : Typeface.NORMAL));
      float l = p.measureText(s); if (l > maks) p.setTextSize(ukuran * maks / l);
      k.drawText(s, x, y, p);
    }
    void sholat(float y, float t, boolean daftar) {
      JSONArray a = d.optJSONArray("sholat");
      int n = -1;
      for (int i = 0; a != null && i < a.length(); i++) if (a.optJSONArray(i).optLong(1) > System.currentTimeMillis()) { n = i; break; }
      p.setColor(aksen);
      p.setShader(new LinearGradient(0, y, w, y + t, gelapkan(aksen, .65f), aksen, Shader.TileMode.CLAMP));
      k.drawRoundRect(0, y, w, y + t, 22, 22, p);
      if (n < 0) { tulis("Buka Quranku untuk memperbarui jadwal", 14, y + t / 2, 13, Color.WHITE, true, w - 28); return; }
      JSONArray s = a.optJSONArray(n);
      boolean baris = daftar && t >= 100 && w >= 230;
      float tengah = baris ? y + (t - 48) / 2 : y + t / 2;
      tulis("Berikutnya · " + d.optString("kota"), 16, tengah - 14, 12, 0xCCFFFFFF, false, w - 32);
      tulis(s.optString(0) + " " + jam(s.optLong(1)), 16, tengah + 18, Math.min(32, t * .3f), Color.WHITE, true, w - 32);
      if (!baris) return;
      String hariIni = new SimpleDateFormat("yyyyMMdd", Locale.US).format(new Date(s.optLong(1)));
      int kol = 0; float lk = (w - 16) / 5f;
      for (int i = 0; i < a.length() && kol < 5; i++) {
        JSONArray e = a.optJSONArray(i);
        if (e.optString(0).equals("Terbit") || !hariIni.equals(new SimpleDateFormat("yyyyMMdd", Locale.US).format(new Date(e.optLong(1))))) continue;
        float x = 8 + lk * kol++;
        if (i == n) kotak(x + 2, y + t - 46, lk - 4, 38, 0x33FFFFFF);
        tulis(e.optString(0), x + 6, y + t - 30, 10, 0xCCFFFFFF, false, lk - 10);
        tulis(jam(e.optLong(1)), x + 6, y + t - 15, 12, Color.WHITE, true, lk - 10);
      }
    }
    void streak(float y, float t) {
      kotak(0, y, w, t, kartu);
      String akhir = d.optString("akhirHari");
      boolean sudah = akhir.equals(hari(0));
      int n = sudah || akhir.equals(hari(-1)) ? d.optInt("streak") : 0;
      boolean pekan = t >= 140 && w >= 200;
      float isi = pekan ? t - 40 : t, tinggi = Math.min(isi * .72f, w * .42f);
      Path f = new Path();
      f.moveTo(54, 4); f.cubicTo(58, 22, 70, 30, 76, 43); f.cubicTo(78, 39, 79, 35, 78, 30);
      f.cubicTo(89, 43, 93, 59, 91, 74); f.cubicTo(88, 99, 72, 114, 50, 114); f.cubicTo(28, 114, 11, 98, 10, 75);
      f.cubicTo(9, 60, 16, 47, 24, 39); f.cubicTo(24, 47, 27, 53, 32, 55); f.cubicTo(28, 34, 42, 22, 54, 4); f.close();
      int luar = warna(d, "api", "#f5a800"), dalam = warna(d, "api2", "#ffd84d");
      k.save(); k.translate(10, y + (isi - tinggi) / 2); k.scale(tinggi / 118, tinggi / 118);
      p.setColor(Color.BLACK); p.setShader(new LinearGradient(0, 40, 0, 114, luar, dalam, Shader.TileMode.CLAMP));
      p.setAlpha(sudah ? 255 : 110); k.drawPath(f, p); p.setShader(null);
      p.setColor(dalam); p.setAlpha(sudah ? 235 : 90); api(52, 84, 26, 50);
      p.setColor(Color.WHITE); p.setAlpha(sudah ? 235 : 90); api(50, 96, 14, 30);
      k.restore(); p.setAlpha(255);
      float x = 18 + tinggi * .85f, mid = y + isi / 2, lebar = w - x - 10;
      tulis(String.valueOf(n), x, mid + 4, Math.min(38, isi * .36f), teks, true, lebar);
      tulis("hari beruntun", x, mid + 22, 13, teks, true, lebar);
      if (isi >= 100) tulis(d.optString("tingkat"), x, mid + 38, 11, redup, false, lebar);
      if (!pekan) return;
      JSONArray a = d.optJSONArray("pekan");
      String dibaca = a == null ? "" : a.toString();
      for (int i = 0; i < 7; i++) {
        float cx = w / 14 * (2 * i + 1), cy = y + t - 24;
        boolean ya = dibaca.contains("\"" + hari(i - 6) + "\"");
        p.setShader(null); p.setColor(ya ? aksen : bg); k.drawCircle(cx, cy, 10, p);
        if (ya) tulis("✓", cx - 5, cy + 4, 12, Color.WHITE, true, 12);
      }
    }
    // Lidah api bagian dalam
    void api(float x, float y, float lebar, float tinggi) {
      Path f = new Path(); float r = lebar, atas = y - tinggi * .7f;
      f.moveTo(x, atas);
      f.cubicTo(x + r * .3f, y - tinggi * .35f, x + r, y - tinggi * .15f, x + r, y + tinggi * .1f);
      f.cubicTo(x + r, y + tinggi * .5f, x - r, y + tinggi * .5f, x - r, y + tinggi * .1f);
      f.cubicTo(x - r, y - tinggi * .15f, x - r * .3f, y - tinggi * .35f, x, atas);
      k.drawPath(f, p);
    }
    void baca(float y, float t) {
      kotak(0, y, w, t, kartu);
      float mid = y + t / 2;
      tulis("Lanjutkan baca", 16, mid - 10, 11, redup, false, w - 32);
      tulis(d.optString("surah", "Mulai membaca"), 16, mid + 11, 18, teks, true, w - 70);
      if (t >= 60) tulis(d.optString("ayat"), 16, mid + 29, 12, redup, false, w - 70);
      if (w < 170) return;
      p.setShader(null); p.setColor(aksen); k.drawCircle(w - 30, mid, 17, p);
      tulis("▶", w - 35, mid + 5, 13, Color.WHITE, false, 14);
    }
    static int gelapkan(int c, float f) { return Color.rgb((int) (Color.red(c) * f), (int) (Color.green(c) * f), (int) (Color.blue(c) * f)); }
  }
}
