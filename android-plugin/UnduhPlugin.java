package id.belajar.quranku;
import android.app.DownloadManager;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.*;

/* Unduhan diserahkan ke DownloadManager Android: tetap jalan walau aplikasi ditutup. */
@CapacitorPlugin(name = "Unduh")
public class UnduhPlugin extends Plugin {
  private DownloadManager dm() { return (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE); }
  private File berkas(String n) { return new File(getContext().getExternalFilesDir("murottal"), n); }
  /* nama berkas -> {id, status, persen} untuk unduhan yang belum selesai */
  private Map<String, long[]> belum() {
    Map<String, long[]> m = new HashMap<>();
    try (Cursor c = dm().query(new DownloadManager.Query())) {
      while (c.moveToNext()) {
        long st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
        if (st == DownloadManager.STATUS_SUCCESSFUL) continue;
        long ada = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
        long total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
        m.put(c.getString(c.getColumnIndexOrThrow(DownloadManager.COLUMN_DESCRIPTION)),
          new long[]{ c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_ID)), st, total > 0 ? ada * 100 / total : 0 });
      }
    }
    return m;
  }
  @PluginMethod public void mulai(PluginCall call) {
    String url = call.getString("url"), nama = call.getString("nama");
    try {
      long[] u = belum().get(nama);
      if (u != null && u[1] == DownloadManager.STATUS_FAILED) { dm().remove(u[0]); u = null; }
      if (u == null && !berkas(nama).exists()) {
        dm().enqueue(new DownloadManager.Request(Uri.parse(url))
          .setTitle(call.getString("judul", nama)).setDescription(nama)
          .setAllowedOverMetered(true).setAllowedOverRoaming(true)
          .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
          .setDestinationInExternalFilesDir(getContext(), "murottal", nama));
      }
      call.resolve();
    } catch (Exception e) { call.reject(e.getMessage()); }
  }
  @PluginMethod public void status(PluginCall call) {
    Map<String, long[]> b = belum();
    JSObject selesai = new JSObject(), aktif = new JSObject();
    File[] f = getContext().getExternalFilesDir("murottal").listFiles();
    if (f != null) for (File x : f) if (!b.containsKey(x.getName())) selesai.put(x.getName(), Uri.fromFile(x).toString());
    for (Map.Entry<String, long[]> e : b.entrySet()) if (e.getValue()[1] != DownloadManager.STATUS_FAILED) aktif.put(e.getKey(), e.getValue()[2]);
    call.resolve(new JSObject().put("selesai", selesai).put("aktif", aktif));
  }
  @PluginMethod public void batal(PluginCall call) {
    for (Map.Entry<String, long[]> e : belum().entrySet()) if (!"apk".equals(e.getKey())) dm().remove(e.getValue()[0]);
    call.resolve();
  }
  @PluginMethod public void hapus(PluginCall call) { berkas(call.getString("nama")).delete(); call.resolve(); }
  private File apk() { return new File(getContext().getExternalFilesDir("apk"), "quranku.apk"); }
  @PluginMethod public void unduhApk(PluginCall call) {
    apk().delete();
    long id = dm().enqueue(new DownloadManager.Request(Uri.parse(call.getString("url")))
      .setTitle("Pembaruan Quranku").setDescription("apk")
      .setAllowedOverMetered(true).setAllowedOverRoaming(true)
      .setDestinationInExternalFilesDir(getContext(), "apk", "quranku.apk"));
    call.resolve(new JSObject().put("id", id));
  }
  @PluginMethod public void statusApk(PluginCall call) {
    try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(call.getData().optLong("id")))) {
      if (!c.moveToFirst()) { call.resolve(new JSObject().put("gagal", true)); return; }
      int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
      long ada = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
      long total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
      call.resolve(new JSObject().put("selesai", st == DownloadManager.STATUS_SUCCESSFUL)
        .put("gagal", st == DownloadManager.STATUS_FAILED).put("persen", total > 0 ? ada * 100 / total : 0));
    }
  }
  @PluginMethod public void pasang(PluginCall call) {
    Context x = getContext();
    boolean izin = android.os.Build.VERSION.SDK_INT < 26 || x.getPackageManager().canRequestPackageInstalls();
    android.content.Intent i = izin
      ? new android.content.Intent(android.content.Intent.ACTION_VIEW).setDataAndType(
          androidx.core.content.FileProvider.getUriForFile(x, x.getPackageName() + ".fileprovider", apk()), "application/vnd.android.package-archive")
        .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
      : new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + x.getPackageName()));
    x.startActivity(i.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK));
    call.resolve(new JSObject().put("izin", izin));
  }
}
