package id.belajar.quranku;
import android.content.*;
import android.content.pm.*;
import android.provider.Settings;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Kunci")
public class KunciPlugin extends Plugin {
  @PluginMethod public void simpan(PluginCall call) {
    getContext().getSharedPreferences("kunci", 0).edit().putString("data", call.getString("data")).apply();
    call.resolve();
  }
  @PluginMethod public void status(PluginCall call) {
    String on = Settings.Secure.getString(getContext().getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
    org.json.JSONObject w = KunciService.terkunci(getContext());
    JSObject r = new JSObject().put("izin", on != null && on.contains(getContext().getPackageName() + "/"));
    if (w != null) r.put("nama", w.optString("nama")).put("mulai", w.optLong("mulai"));
    call.resolve(r);
  }
  @PluginMethod public void bukaIzin(PluginCall call) {
    getContext().startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    call.resolve();
  }
  @PluginMethod public void daftarApp(PluginCall call) {
    PackageManager pm = getContext().getPackageManager();
    JSObject apps = new JSObject();
    for (ResolveInfo i : pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
      String p = i.activityInfo.packageName;
      /* telepon, pesan, pengaturan, dan Quranku tidak boleh dikunci */
      if (p.equals(getContext().getPackageName()) || p.matches(".*(dialer|contacts|settings|messaging|\\.mms|telecom|phone$).*")) continue;
      apps.put(p, i.loadLabel(pm).toString());
    }
    call.resolve(new JSObject().put("apps", apps));
  }
}
