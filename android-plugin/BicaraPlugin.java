package id.belajar.quranku;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;

// Membacakan teks Indonesia dengan mesin suara bawaan HP.
@CapacitorPlugin(name = "Bicara")
public class BicaraPlugin extends Plugin {
  private TextToSpeech tts;
  private boolean siap = false, gagal = false;
  private Runnable tertunda;
  private final ConcurrentHashMap<String, PluginCall> antre = new ConcurrentHashMap<>();
  private int urut = 0;

  @Override public void load() {
    tts = new TextToSpeech(getContext(), status -> getActivity().runOnUiThread(() -> {
      siap = status == TextToSpeech.SUCCESS && tts.setLanguage(new Locale("id", "ID")) >= TextToSpeech.LANG_AVAILABLE;
      gagal = !siap;
      if (siap) tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override public void onStart(String id) {}
        @Override public void onDone(String id) { selesai(id); }
        @Override public void onError(String id) { selesai(id); }
        @Override public void onStop(String id, boolean putus) { selesai(id); }
      });
      if (tertunda != null) { tertunda.run(); tertunda = null; }
    }));
  }
  private void selesai(String id) {
    PluginCall c = antre.remove(id);
    if (c != null) c.resolve(new JSObject());
  }
  private void batalkan() {
    if (tertunda != null) tertunda = null;
    if (siap) tts.stop();
    for (String id : antre.keySet()) selesai(id);
  }
  @PluginMethod public void bicara(PluginCall call) {
    getActivity().runOnUiThread(() -> {
      batalkan();
      final String id = "u" + (++urut);
      antre.put(id, call);
      Runnable jalan = () -> {
        if (gagal) { antre.remove(id); call.reject("Suara bahasa Indonesia belum tersedia di HP ini"); return; }
        tts.setSpeechRate(call.getFloat("laju", 1f));
        if (tts.speak(call.getString("teks", ""), TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) selesai(id);
      };
      if (siap || gagal) jalan.run(); else tertunda = jalan;
    });
  }
  @PluginMethod public void henti(PluginCall call) {
    getActivity().runOnUiThread(() -> { batalkan(); call.resolve(); });
  }
  @Override protected void handleOnDestroy() { if (tts != null) tts.shutdown(); }
}
