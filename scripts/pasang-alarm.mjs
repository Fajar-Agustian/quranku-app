import { readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
const main = 'android/app/src/main';
for (const f of readdirSync('native')) copyFileSync(`native/${f}`, `${main}/java/id/belajar/quranku/${f}`);
let m = readFileSync(`${main}/AndroidManifest.xml`, 'utf8');
if (!m.includes('.Bunyi')) {
  const izin = ['USE_EXACT_ALARM', 'RECEIVE_BOOT_COMPLETED', 'USE_FULL_SCREEN_INTENT'].map(p => `<uses-permission android:name="android.permission.${p}"/>`).join('');
  const isi = `<receiver android:name=".Alarm" android:exported="false"><intent-filter>${['BOOT_COMPLETED', 'MY_PACKAGE_REPLACED', 'TIME_SET', 'TIMEZONE_CHANGED'].map(a => `<action android:name="android.intent.action.${a}"/>`).join('')}</intent-filter></receiver><service android:name=".Bunyi" android:exported="false" android:foregroundServiceType="mediaPlayback"/><activity android:name=".Layar" android:exported="false" android:excludeFromRecents="true"/>`;
  m = m.replace('</application>', isi + '</application>').replace('</manifest>', izin + '</manifest>');
  writeFileSync(`${main}/AndroidManifest.xml`, m);
}
