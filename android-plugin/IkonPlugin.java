package id.belajar.quranku;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Ganti ikon: hanya satu activity-alias yang aktif. */
@CapacitorPlugin(name = "Ikon")
public class IkonPlugin extends Plugin {
  private ComponentName alias(String n) { return new ComponentName(getContext(), getContext().getPackageName() + ".Ikon" + n); }
  private void atur(String n, boolean aktif) {
    getContext().getPackageManager().setComponentEnabledSetting(alias(n),
      aktif ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
  }
  @PluginMethod public void baca(PluginCall call) {
    boolean gelap = getContext().getPackageManager().getComponentEnabledSetting(alias("Dark")) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    call.resolve(new JSObject().put("nama", gelap ? "dark" : "default"));
  }
  @PluginMethod public void pilih(PluginCall call) {
    boolean gelap = "dark".equals(call.getString("nama"));
    try {
      atur(gelap ? "Dark" : "Default", true);  // aktifkan dulu supaya ikon tidak pernah hilang
      atur(gelap ? "Default" : "Dark", false);
      call.resolve();
    } catch (Exception e) { call.reject(e.getMessage()); }
  }
}
