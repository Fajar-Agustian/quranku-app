package id.belajar.quranku;
import android.content.*;
import android.os.Build;

public class AdzanReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    String a = i.getAction();
    if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { AdzanPlugin.pasang(c); return; }
    Intent s = new Intent(c, AdzanService.class).putExtra("judul", i.getStringExtra("judul")).putExtra("suara", i.getStringExtra("suara"));
    if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
  }
}
