package id.belajar.quranku;
import android.app.*;
import android.content.*;
import android.media.*;
import android.os.*;

/* Memutar adzan sampai selesai atau tombol Hentikan ditekan. */
public class AdzanService extends Service {
  private MediaPlayer pemutar;
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent i, int flags, int id) {
    if (i == null || "stop".equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
    Notification.Builder b;
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationChannel k = new NotificationChannel("adzan_putar", "Pemutar adzan", NotificationManager.IMPORTANCE_HIGH);
      k.setSound(null, null);
      getSystemService(NotificationManager.class).createNotificationChannel(k);
      b = new Notification.Builder(this, "adzan_putar");
    } else b = new Notification.Builder(this);
    PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, AdzanService.class).setAction("stop"), PendingIntent.FLAG_IMMUTABLE);
    PendingIntent buka = PendingIntent.getActivity(this, 2, getPackageManager().getLaunchIntentForPackage(getPackageName()), PendingIntent.FLAG_IMMUTABLE);
    int ikon = getResources().getIdentifier("ic_stat_quranku", "drawable", getPackageName());
    startForeground(77, b.setSmallIcon(ikon).setContentTitle(i.getStringExtra("judul")).setContentText("Adzan sedang diputar")
        .setContentIntent(buka).setOngoing(true).addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this, android.R.drawable.ic_media_pause), "Hentikan", stop).build()).build());
    if (pemutar != null) pemutar.release();
    int suara = getResources().getIdentifier(i.getStringExtra("suara"), "raw", getPackageName());
    AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
    am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
    pemutar = suara == 0 ? null : MediaPlayer.create(this, suara, a, am.generateAudioSessionId());
    if (pemutar == null) { stopSelf(); return START_NOT_STICKY; }
    pemutar.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
    pemutar.setOnCompletionListener(m -> stopSelf());
    pemutar.start();
    return START_NOT_STICKY;
  }
  @Override public void onDestroy() {
    if (pemutar != null) pemutar.release();
    ((AudioManager) getSystemService(AUDIO_SERVICE)).abandonAudioFocus(null);
    super.onDestroy();
  }
}
