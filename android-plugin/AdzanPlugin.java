package id.belajar.quranku;
import android.app.*;
import android.content.*;
import android.os.Build;
import android.net.Uri;
import android.provider.Settings;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.*;

/* Menjadwalkan adzan dengan alarm tepat waktu. */
@CapacitorPlugin(name = "Adzan")
public class AdzanPlugin extends Plugin {
  static void pasang(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    SharedPreferences s = c.getSharedPreferences("adzan", 0);
    for (int i = 0; i < 64; i++) am.cancel(alarm(c, i, null, null));
    if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) return;
    try {
      JSONArray j = new JSONArray(s.getString("jadwal", "[]"));
      PendingIntent buka = PendingIntent.getActivity(c, 0, c.getPackageManager().getLaunchIntentForPackage(c.getPackageName()), PendingIntent.FLAG_IMMUTABLE);
      for (int i = 0; i < j.length() && i < 64; i++) {
        JSONObject w = j.getJSONObject(i);
        if (w.getLong("pada") > System.currentTimeMillis())
          am.setAlarmClock(new AlarmManager.AlarmClockInfo(w.getLong("pada"), buka), alarm(c, i, w.getString("judul"), w.getString("suara")));
      }
    } catch (JSONException e) { android.util.Log.e("Adzan", "jadwal rusak", e); }
  }
  private static PendingIntent alarm(Context c, int i, String judul, String suara) {
    Intent x = new Intent(c, AdzanReceiver.class).putExtra("judul", judul).putExtra("suara", suara);
    return PendingIntent.getBroadcast(c, 5000 + i, x, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }
  @PluginMethod public void jadwal(PluginCall call) {
    Context c = getContext();
    JSArray j = call.getArray("daftar"); if (j == null) j = new JSArray();
    c.getSharedPreferences("adzan", 0).edit().putString("jadwal", j.toString()).apply();
    pasang(c);
    boolean tepat = Build.VERSION.SDK_INT < 31 || ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).canScheduleExactAlarms();
    if (!tepat && j.length() > 0 && Boolean.TRUE.equals(call.getBoolean("minta")))
      c.startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    call.resolve(new JSObject().put("tepat", tepat));
  }
  @PluginMethod public void tes(PluginCall call) {
    new AdzanReceiver().onReceive(getContext(), new Intent().putExtra("judul", "Tes adzan").putExtra("suara", "adzan"));
    call.resolve();
  }
}
