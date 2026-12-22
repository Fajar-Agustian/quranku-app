package id.belajar.quranku;
import android.accessibilityservice.AccessibilityService;
import android.content.*;
import android.os.*;
import android.view.accessibility.AccessibilityEvent;
import org.json.*;

public class KunciService extends AccessibilityService {
  private final Handler jam = new Handler(Looper.getMainLooper());
  private String depan = "";
  private final Runnable ulang = new Runnable() { public void run() { periksa(); jam.postDelayed(this, 30000); } };

  static JSONObject baca(Context c) {
    try { return new JSONObject(c.getSharedPreferences("kunci", 0).getString("data", "{}")); } catch (JSONException e) { return new JSONObject(); }
  }
  /* waktu sholat yang sedang mengunci, atau null */
  static JSONObject terkunci(Context c) {
    JSONObject d = baca(c);
    JSONArray j = d.optJSONArray("jadwal");
    long kini = System.currentTimeMillis();
    if (!d.optBoolean("aktif") || j == null || kini < d.optLong("tunda")) return null;
    for (int i = 0; i < j.length(); i++) {
      JSONObject w = j.optJSONObject(i);
      if (kini >= w.optLong("mulai") && kini < w.optLong("akhir")) return w.optLong("mulai") == d.optLong("selesai") ? null : w;
    }
    return null;
  }
  private void periksa() {
    JSONArray a = baca(this).optJSONArray("apps");
    PowerManager p = (PowerManager) getSystemService(POWER_SERVICE);
    if (!p.isInteractive() || terkunci(this) == null) return;
    if (baca(this).optBoolean("semua")) { if (bolehDikunci(depan)) bukaQuranku(); return; }
    if (a == null) return;
    for (int i = 0; i < a.length(); i++) if (depan.equals(a.optString(i))) { bukaQuranku(); return; }
  }
  private void bukaQuranku() {
    startActivity(getPackageManager().getLaunchIntentForPackage(getPackageName()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
  }
  /* mode semua aplikasi: telepon, pesan, pengaturan, pemasang, dan layar utama tetap terbuka */
  private boolean bolehDikunci(String p) {
    if (p.equals(getPackageName()) || p.matches(".*(dialer|contacts|settings|securitycenter|messaging|\\.mms|telecom|phone$|packageinstaller|launcher|emergency|inputmethod).*")) return false;
    Intent utama = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
    for (android.content.pm.ResolveInfo r : getPackageManager().queryIntentActivities(utama, 0)) if (p.equals(r.activityInfo.packageName)) return false;
    return getPackageManager().getLaunchIntentForPackage(p) != null;
  }
  @Override protected void onServiceConnected() { jam.post(ulang); }
  @Override public void onAccessibilityEvent(AccessibilityEvent e) {
    if (e.getPackageName() == null) return;
    String p = e.getPackageName().toString();
    if (p.equals("com.android.systemui")) return;
    depan = p; periksa();
  }
  @Override public void onInterrupt() {}
  @Override public void onDestroy() { jam.removeCallbacks(ulang); super.onDestroy(); }
}
