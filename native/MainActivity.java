package id.belajar.quranku;
import android.os.Bundle;import com.getcapacitor.*;import com.getcapacitor.annotation.CapacitorPlugin;import org.json.*;
public class MainActivity extends BridgeActivity {
 public void onCreate(Bundle b){registerPlugin(Jam.class);super.onCreate(b);}
 @CapacitorPlugin(name="Jam")
 public static class Jam extends Plugin {
  @PluginMethod public void daftar(PluginCall c){JSObject r=new JSObject();r.put("alarm",Alarm.baca(getContext()));c.resolve(r);}
  @PluginMethod public void atur(PluginCall c){try{
   JSONArray lama=Alarm.baca(getContext()),baru=c.getArray("alarm");
   for(int i=0;i<lama.length();i++){JSONObject o=lama.getJSONObject(i);o.put("aktif",false);Alarm.pasang(getContext(),o);}
   Alarm.simpan(getContext(),baru);
   for(int i=0;i<baru.length();i++)Alarm.pasang(getContext(),baru.getJSONObject(i));
   c.resolve();}catch(Exception e){c.reject("Gagal memasang alarm",e);}}
 }
}
