package id.belajar.quranku;
import android.app.*;import android.content.*;import android.os.*;import android.media.*;import android.net.Uri;import org.json.*;import java.util.Calendar;
public class Layar extends Activity {
 protected void onCreate(Bundle b){super.onCreate(b);setShowWhenLocked(true);setTurnScreenOn(true);
  android.widget.Button t=new android.widget.Button(this);t.setTextSize(28);t.setText(getIntent().getStringExtra("label")+"\n\nMATIKAN ALARM");
  t.setOnClickListener(x->{stopService(new Intent(this,Bunyi.class));finish();});setContentView(t);}
}
