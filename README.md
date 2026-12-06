# موقع صقر الجزيرة للزجاج — نسخة مستقلة (Vercel + Supabase)

نسخة من موقع «صقر الجزيرة للزجاج» شغّالة برّه Muse: نفس التصميم، والصقر في البداية، ولوحة التحكم، وكل المحتوى (15 خدمة، 13 مقالة، 87 سؤال، التقييمات والمشاريع والإعدادات).

## مكونات المشروع
| المسار | الوظيفة |
|---|---|
| `src/` | واجهة الموقع (React + Tailwind) |
| `api/actions.ts` | الـ API (دالة Vercel): قراءة المحتوى للكل، والتعديل بكلمة سر لوحة التحكم بس |
| `shared/schemas.ts` | أشكال البيانات والتحقق منها |
| `supabase/migrations/0001_init.sql` | جداول قاعدة البيانات |
| `supabase/seed.sql` | كل محتوى الموقع الحالي بالحرف |
| `content/site-data.json` | نفس المحتوى JSON (احتياطي للبناء) |
| `scripts/prerender.mjs` | بيعمل صفحة HTML كاملة لكل صفحة + `sitemap.xml` + `robots.txt` عشان جوجل |
| `assets-b64/` + `scripts/restore-assets.mjs` | الصور محفوظة نصياً وبترجع تلقائياً قبل البناء |

## روابط الصفحات
- `/` الرئيسية
- `/services/<slug>` الخدمات (مثلاً `/services/facades`, `/services/securit-glass`)
- `/blog` و `/blog/<slug>` المقالات
- `/projects`, `/reviews`, `/about`, `/contact`
- `/admin` دخول لوحة التحكم (مش ظاهرة للزوار)

## خطوات التشغيل
### 1) Supabase (قاعدة البيانات)
1. اعمل مشروع جديد على supabase.com.
2. من **SQL Editor** شغّل `supabase/migrations/0001_init.sql`، وبعده `supabase/seed.sql`.
3. من **Project Settings → API** خد: `Project URL` و `anon public key` و `service_role key`.

### 2) Vercel (الاستضافة)
1. Add New → Project → اختار الريبو من GitHub.
2. Framework: **Vite** (موجودة في `vercel.json`).
3. في **Environment Variables** حط:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (سري)
   - `ADMIN_PASSWORD` (كلمة سر لوحة التحكم، 8 حروف على الأقل)
   - `SITE_URL` (رابط الموقع، مثلاً `https://saqr-glass.vercel.app` لحد ما الدومين يتشتري)
4. Deploy.

### 3) بعد التعديل من لوحة التحكم
التعديلات بتظهر للزوار فوراً. لكن صفحات HTML اللي جوجل بيقراها بتتحدث مع كل Deploy، فبعد تعديلات كبيرة اعمل **Redeploy** من Vercel (أو اعمل Deploy Hook).

## تشغيل محلي
```bash
npm install
cp .env.example .env.local   # واملأ القيم
npx vercel dev               # الموقع + الـ API
npm run build                # بناء نسخة الإنتاج
npm run typecheck
```

## ملاحظات
- رقم التواصل: 0556474525.
- ماتحطش أي مفتاح في GitHub. المفاتيح في Vercel بس.
- لما تشتري الدومين: غيّر `SITE_URL` واعمل Redeploy، وبعدين ضيفه في Google Search Console وابعت `sitemap.xml`.
