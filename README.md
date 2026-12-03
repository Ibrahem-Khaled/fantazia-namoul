# فانتازيا نامول — Fantazia Namoul

صفحة الهبوط الرسمية لتجربة **فانتازيا نامول** — قراءتك للملعب بتتحول لنقاط.

## البنية المعمارية للمشروع
```text
├── index.html                  # الصفحة الرئيسية (SEO + Open Graph + Semantic HTML)
├── assets/
│   ├── favicon.svg             # أيقونة الموقع
│   ├── css/
│   │   └── styles.css          # نظام التصميم والأنيميشن (Obsidian + Volt)
│   ├── js/
│   │   ├── data.js             # إعدادات الروابط وبيانات المحرك والتشكيلة والترتيب
│   │   └── app.js              # منطق التفاعل والربط بين التشكيلة وشاشة الموبايل
│   └── images/                 # الصور المخصصة لكل سيكشن
├── .github/workflows/
│   └── deploy.yml              # نشر تلقائي على GitHub Pages
└── .nojekyll                   # تجاوز معالجة Jekyll
```

## ربط ملف الـ APK للتحميل المباشر
افتح ملف `assets/js/data.js` وضع رابط التحميل (مثل رابط ملف `.apk` داخل **GitHub Releases**) في `DOWNLOAD_CONFIG`:
```js
export const DOWNLOAD_CONFIG = {
    version: 'v1.0',
    fileSize: '24 MB',
    minAndroid: 'Android 8.0+',
    directUrl: 'https://github.com/<USER>/<REPO>/releases/download/v1.0/fantazia-namoul-v1.0.apk',
    mirrorUrl: 'https://github.com/<USER>/<REPO>/releases/latest',
};
```

## خطوات التشغيل والنشر على GitHub Pages
1. أنشئ مستودعاً جديداً (Repository) على GitHub.
2. ارفع الملفات إلى الفرع `main`:
   ```bash
   git init
   git add .
   git commit -m "feat(landing): complete Fantazia Namoul landing page with assets and GitHub Pages workflow"
   git branch -M main
   git remote add origin https://github.com/<USER>/<REPO>.git
   git push -u origin main
   ```
3. من إعدادات المستودع على GitHub:
   - ادخل إلى **Settings → Pages**.
   - تحت **Build and deployment → Source**، اختر **GitHub Actions**.
4. سيعمل الـ Workflow تلقائياً عند كل `push` على `main` وسيظهر رابط الموقع المباشر لتشاركه مع أصدقائك.
