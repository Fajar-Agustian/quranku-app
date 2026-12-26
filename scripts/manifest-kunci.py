p = 'android/app/src/main/AndroidManifest.xml'
s = open(p).read()
if 'KunciService' not in s:
    s = s.replace('</application>', '''<service android:name=".KunciService" android:exported="true" android:label="Kunci Sholat Quranku" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
<intent-filter><action android:name="android.accessibilityservice.AccessibilityService"/></intent-filter>
<meta-data android:name="android.accessibilityservice" android:resource="@xml/kunci_service"/></service></application>''')
    s = s.replace('</manifest>', '<queries><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.HOME"/></intent></queries></manifest>')
    open(p, 'w').write(s)

# FileProvider untuk berbagi gambar hadits dan memasang APK pembaruan.
# Daftar path ada di ikon/xml/file_paths.xml.
s = open(p).read()
if 'id.belajar.quranku.fileprovider' not in s:
    open(p, 'w').write(s.replace('</application>', '''<provider android:name="androidx.core.content.FileProvider" android:authorities="id.belajar.quranku.fileprovider" android:exported="false" android:grantUriPermissions="true">
<meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/file_paths"/></provider></application>'''))

# Widget layar utama
s = open(p).read()
if 'Widget$Sholat' not in s:
    open(p, 'w').write(s.replace('</application>', '''<receiver android:name=".Widget$Sholat" android:exported="false" android:label="Jadwal Sholat"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_sholat"/></receiver>
<receiver android:name=".Widget$Streak" android:exported="false" android:label="Streak"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_streak"/></receiver>
<receiver android:name=".Widget$Baca" android:exported="false" android:label="Lanjutkan Baca"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_baca"/></receiver>
<receiver android:name=".Widget$Ringkas" android:exported="false" android:label="Ringkasan Quranku"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_ringkas"/></receiver>
</application>'''))

# Izin melihat mesin suara (Android 11+), untuk Mode Dengar
s = open(p).read()
if 'TTS_SERVICE' not in s:
    open(p, 'w').write(s.replace('</manifest>', '<queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries></manifest>'))

# Pemutar adzan
s = open(p).read()
if 'AdzanService' not in s:
    s = s.replace('</application>', '''<service android:name=".AdzanService" android:exported="false" android:foregroundServiceType="mediaPlayback"/>
<receiver android:name=".AdzanReceiver" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.MY_PACKAGE_REPLACED"/></intent-filter></receiver></application>''')
    s = s.replace('</manifest>', '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/></manifest>')
    open(p, 'w').write(s)

# Ganti ikon: peluncur pindah dari MainActivity ke dua alias
import re
s = open(p).read()
if 'IkonDefault' not in s:
    m = re.search(r'<activity\b[^>]*?MainActivity.*?</activity>', s, re.S)
    saring = '<intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>'
    blok = re.sub(r'<intent-filter>(?:(?!</intent-filter>).)*?category\.LAUNCHER.*?</intent-filter>', '', m.group(0), flags=re.S)
    assert blok != m.group(0), 'Filter LAUNCHER tidak ditemukan'
    for nama, ikon, aktif in (('Default', 'ic_launcher', 'true'), ('Dark', 'ic_launcher_dark', 'false')):
        blok += f'\n<activity-alias android:name=".Ikon{nama}" android:targetActivity=".MainActivity" android:enabled="{aktif}" android:exported="true" android:label="@string/app_name" android:icon="@mipmap/{ikon}" android:roundIcon="@mipmap/{ikon}_round">{saring}</activity-alias>'
    open(p, 'w').write(s[:m.start()] + blok + s[m.end():])
