package id.belajar.quranku;
import android.app.*;import android.content.*;import android.os.*;import android.media.*;import android.net.Uri;import org.json.*;import java.util.Calendar;
public class Alarm extends BroadcastReceiver {
 static JSONArray baca(Context c){try{return new JSONArray(c.getSharedPreferences("alarm",0).getString("d","[]"));}catch(Exception e){return new JSONArray();}}
 static void simpan(Context c,JSONArray a){c.getSharedPreferences("alarm",0).edit().putString("d",a.toString()).commit();}
 static long berikut(JSONObject o){
  JSONArray h=o.optJSONArray("hari");
  for(int i=0;i<8;i++){Calendar k=Calendar.getInstance();k.add(Calendar.DATE,i);k.set(Calendar.HOUR_OF_DAY,o.optInt("jam"));k.set(Calendar.MINUTE,o.optInt("menit"));k.set(Calendar.SECOND,0);k.set(Calendar.MILLISECOND,0);
   if(k.getTimeInMillis()<=System.currentTimeMillis())continue;
   if(h==null||h.length()==0||h.toString().contains(""+k.get(Calendar.DAY_OF_WEEK)))return k.getTimeInMillis();}
  return 0;}
 static PendingIntent pi(Context c,int id){return PendingIntent.getBroadcast(c,id,new Intent(c,Alarm.class).putExtra("id",id),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
 static void pasang(Context c,JSONObject o){
  AlarmManager m=c.getSystemService(AlarmManager.class);int id=o.optInt("id");m.cancel(pi(c,id));
  if(!o.optBoolean("aktif"))return;
  PendingIntent buka=PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
  m.setAlarmClock(new AlarmManager.AlarmClockInfo(berikut(o),buka),pi(c,id));}
 public void onReceive(Context c,Intent i){
  JSONArray a=baca(c);boolean bunyi=i.getAction()==null;
  for(int n=0;n<a.length();n++){JSONObject o=a.optJSONObject(n);
   if(!bunyi){pasang(c,o);continue;}
   if(o.optInt("id")!=i.getIntExtra("id",-1))continue;
   c.startForegroundService(new Intent(c,Bunyi.class).putExtra("label",o.optString("label")).putExtra("suara",o.optString("suara")));
   if(o.optJSONArray("hari")==null||o.optJSONArray("hari").length()==0){try{o.put("aktif",false);}catch(Exception e){}simpan(c,a);}else pasang(c,o);}
 }
}
