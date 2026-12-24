import os
p = 'android/app/src/main/AndroidManifest.xml'
s = open(p).read()
if 'KunciService' not in s:
    s = s.replace('</application>', '''<service android:name=".KunciService" android:exported="true" android:label="Kunci Sholat Quranku" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
<intent-filter><action android:name="android.accessibilityservice.AccessibilityService"/></intent-filter>
<meta-data android:name="android.accessibilityservice" android:resource="@xml/kunci_service"/></service></application>''')
    s = s.replace('</manifest>', '<queries><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.HOME"/></intent></queries></manifest>')
    open(p, 'w').write(s)

# FileProvider untuk memasang APK pembaruan dari dalam aplikasi.
s = open(p).read()
if 'id.belajar.quranku.fileprovider' not in s:
    s = s.replace('</application>', '''<provider android:name="androidx.core.content.FileProvider" android:authorities="id.belajar.quranku.fileprovider" android:exported="false" android:grantUriPermissions="true">
<meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/file_paths"/></provider></application>''')
    open(p, 'w').write(s)
os.makedirs('android/app/src/main/res/xml', exist_ok=True)
open('android/app/src/main/res/xml/file_paths.xml', 'w').write('''<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
<external-files-path name="apk" path="apk/"/>
</paths>''')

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

# Alamat balik login Google: quranku://masuk
m = 'android/app/src/main/AndroidManifest.xml'
t = open(m).read()
if 'android:scheme="quranku"' not in t:
    open(m, 'w').write(t.replace('</activity>', '<intent-filter><action android:name="android.intent.action.VIEW"/><category android:name="android.intent.category.DEFAULT"/><category android:name="android.intent.category.BROWSABLE"/><data android:scheme="quranku" android:host="masuk"/></intent-filter></activity>', 1))
