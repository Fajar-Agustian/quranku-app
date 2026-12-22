package id.belajar.quranku;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) { registerPlugin(UnduhPlugin.class); registerPlugin(KunciPlugin.class); registerPlugin(PulauPlugin.class); super.onCreate(b); }
}
