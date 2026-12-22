p = 'android/app/src/main/AndroidManifest.xml'
s = open(p).read()
if 'KunciService' not in s:
    s = s.replace('</application>', '''<service android:name=".KunciService" android:exported="true" android:label="Kunci Sholat Quranku" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
<intent-filter><action android:name="android.accessibilityservice.AccessibilityService"/></intent-filter>
<meta-data android:name="android.accessibilityservice" android:resource="@xml/kunci_service"/></service></application>''')
    s = s.replace('</manifest>', '<queries><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent><intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.HOME"/></intent></queries></manifest>')
    open(p, 'w').write(s)
