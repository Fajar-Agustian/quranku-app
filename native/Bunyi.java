package id.belajar.quranku;
import android.app.*;import android.content.*;import android.os.*;import android.media.*;import android.net.Uri;import org.json.*;import java.util.Calendar;
public class Bunyi extends Service {
 MediaPlayer p;Vibrator v;AudioFocusRequest f;final Handler h=new Handler(Looper.getMainLooper());
 public IBinder onBind(Intent i){return null;}
 public int onStartCommand(Intent i,int flags,int sid){
  if(i==null||"stop".equals(i.getAction())){stopSelf();return START_NOT_STICKY;}
  NotificationManager nm=getSystemService(NotificationManager.class);
  NotificationChannel ch=new NotificationChannel("alarm","Alarm",NotificationManager.IMPORTANCE_HIGH);ch.setSound(null,null);nm.createNotificationChannel(ch);
  PendingIntent layar=PendingIntent.getActivity(this,1,new Intent(this,Layar.class).putExtra("label",i.getStringExtra("label")),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,Bunyi.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE);
  startForeground(7,new Notification.Builder(this,"alarm").setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle(i.getStringExtra("label")).setCategory(Notification.CATEGORY_ALARM).setContentIntent(layar).setFullScreenIntent(layar,true).addAction(new Notification.Action.Builder(null,"Matikan",stop).build()).build());
  lepas();
  AudioAttributes at=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
  AudioManager am=getSystemService(AudioManager.class);
  try{am.setStreamVolume(AudioManager.STREAM_ALARM,am.getStreamMaxVolume(AudioManager.STREAM_ALARM),0);}catch(Exception e){}
  f=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(at).build();am.requestAudioFocus(f);
  String s=i.getStringExtra("suara");
  if(!putar(s==null||s.isEmpty()?null:Uri.parse(s),at))if(!putar(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),at))putar(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),at);
  v=getSystemService(Vibrator.class);v.vibrate(VibrationEffect.createWaveform(new long[]{0,800,400},0),at);
  h.removeCallbacksAndMessages(null);h.postDelayed(this::stopSelf,600000);
  return START_REDELIVER_INTENT;}
 boolean putar(Uri u,AudioAttributes at){if(u==null)return false;
  try{p=new MediaPlayer();p.setAudioAttributes(at);p.setDataSource(this,u);p.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);p.setLooping(true);p.prepare();p.start();return true;}catch(Exception e){return false;}}
 void lepas(){if(p!=null){p.release();p=null;}if(v!=null)v.cancel();if(f!=null)getSystemService(AudioManager.class).abandonAudioFocusRequest(f);}
 public void onDestroy(){h.removeCallbacksAndMessages(null);lepas();}
}
