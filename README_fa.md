# website-erffan

> [English](README.md)

نسخه زنده: [website-erffan.erffanhub.workers.dev](https://website-erffan.erffanhub.workers.dev)

سایت شخصی و پورتفولیوی من. زبان اصلی انگلیسی است و فارسی زبان دوم.
یک Cloudflare Worker با TypeScript و دیتابیس D1، سایت عمومی، صفحه‌های
پروژه و گیست و پنل مدیریت را سرو می‌کند — بدون هیچ فریم‌ورکی.

## این سایت چیست

- **خانه `/` (انگلیسی) و `/fa` (فارسی، راست‌به‌چپ)** — اول هیرو، و
  صفحه‌های جدا برای `/projects` و `/gists` و `/skills` و `/about` و
  `/contact` که هر کدام نسخه `/fa/` هم دارند.
- **صفحه پروژه `/project/<slug>`** — README خود پروژه از گیت‌هاب
  نمایش داده می‌شود (`README.md` برای انگلیسی و `README_fa.md` برای
  فارسی؛ اگر README فارسی نباشد، نسخه انگلیسی با نشانه نمایش داده
  می‌شود)، همراه با اطلاعات ریپو، لینک زنده اگر وجود داشته باشد و
  آخرین ریلیز گیت‌هاب با لینک دانلود مستقیم هر فایل. پروژه‌ای که
  ریلیز ندارد همین را صریح می‌گوید و لینک دانلودی نشان نمی‌دهد.
- **صفحه گیست‌ها `/gists` و `/gist/<id>`** — گیست‌های عمومی روی
  همین سایت خوانده می‌شوند. گیست دوزبانه فایل هم‌زبان با صفحه را
  نشان می‌دهد و گیست تک‌زبانه زبان و آدرس اصلی خودش را نگه می‌دارد.
- **مدیریت `/admin`** — ورود با سکرت `ADMIN_PASSWORD` ورکر، بدون
  رمز پیش‌فرض. تب‌های Projects و Gists و Settings و Stats و
  Messages، با دکمه Sync now در هدر.
- **ظاهر** — پس‌زمینه کرم (`#EEE9DF`)، جوهر تقریباً مشکی، حاشیه‌های
  مشکی ۲ پیکسلی، سایه‌های سخت، یک رنگ تأکیدی زرد کم‌رنگ
  (`#FADD7C`)، تیترهای درشت، کاشی‌های رنگی، سایدبار ثابت با شمارش
  و جست‌وجوی زنده روی پروژه‌ها و گیست‌ها. پنل مدیریت هم همین زبان
  بصری را دارد.

## داده‌ها چطور تازه می‌مانند

یک Cron همان سینکی را اجرا می‌کند که دکمه Sync now در مدیریت اجرا
می‌کند: ریپوهای عمومی (با آخرین ریلیز و هر دو README هر ریپو) و
گیست‌های عمومی (با محتوای فایل‌ها) گرفته می‌شوند، اسنپ‌شات در D1
ذخیره می‌شود و صفحه‌های عمومی همان را می‌خوانند. READMEها و محتوای
گیست‌ها از آدرس raw می‌آیند و سهمیه API گیت‌هاب مصرف نمی‌کنند.
خطای موقت در گرفتن داده، مقدار قبلی را نگه می‌دارد و فقط 404 واقعی
یعنی «وجود ندارد». ریپوهای fork و archived در سینک رد می‌شوند.

هر فیلد فقط یک مالک دارد:

- **گیت‌هاب مالک** نام، README، ستاره، زبان، آخرین به‌روزرسانی و
  ریلیز است.
- **مدیریت مالک** نمایش/پنهان، ترتیب، برجسته‌بودن، لینک زنده و
  یادداشت هر پروژه، پنهان‌بودن هر گیست و متن‌های خود سایت است.

ریپوی پروفایل `erffanhub-00` و خود این سایت به‌صورت پیش‌فرض پنهان‌اند.
قبل از اولین سینک، سایت از داده seed در `src/data.ts` استفاده می‌کند
تا هیچ‌وقت خالی نمایش داده نشود. تعویض زبان همان صفحه را نگه
می‌دارد؛ جهت متن README و گیست از زبان خود محتوا می‌آید و بلوک‌های
کد همیشه چپ‌به‌راست می‌مانند.

## داده seed

فایل `src/data.ts` فقط پشتوانه قبل از اولین سینک است و ۱۳ ریپوی
عمومی و ۷ گیست عمومی را پوشش می‌دهد، از جمله `worker-auto-deploy`.
لینک‌های زنده بررسی‌شده در seed: ‏blood-test-explainer و
web-cheat-terminal روی `erffanhub.workers.dev`، ‏Website-Status-Checker
روی GitHub Pages و erffanhub-bot در تلگرام. ریلیز واقعی برای
KeyLayoutFixer-Ultimate و gist-sync و cheat-terminal و server-tester
وجود دارد؛ `net-tester` هنوز ریلیز ندارد و فقط سورس آن نمایش داده
می‌شود. ‏`server-tester` و `Network-Ping-Pro` با یادداشت «ادغام‌شده
در net-tester» مشخص شده‌اند و برجسته نیستند.

## اجرای محلی

```sh
npm install
cp .dev.vars.example .dev.vars   # یک ADMIN_PASSWORD محلی داخلش بگذار
npm run db:migrate:local
npm run dev                      # http://localhost:8787
```

Seed اختیاری اسنپ‌شات محلی (اول `seed.sql` را می‌سازد، بعد داخل D1
محلی بارگذاری می‌کند):

```sh
npm run db:seed:local
```

## دیپلوی

دیپلوی با GitHub Actions و فقط با تغییر کد روی `main` انجام می‌شود
(`src/**` و `wrangler.toml` و فایل‌های package و `migrations/**`).
پوشی که فقط README را عوض کند دیپلوی نمی‌شود. دیپلوی دستی:

```sh
wrangler d1 create portfolio
# database_id چاپ‌شده را در wrangler.toml بگذار
wrangler d1 migrations apply portfolio --remote
wrangler secret put ADMIN_PASSWORD
npm run deploy
```

## ساختار پروژه

- `src/index.ts` — خود ورکر: روتینگ، رندر، مدیریت و سینک.
- `src/data.ts` — پروژه‌ها، گیست‌ها و مهارت‌های seed.
- `migrations/` — مایگریشن‌های دیتابیس D1.
- `scripts/seed-local.py` — ساخت `seed.sql` اختیاری برای اجرای محلی.
- `scripts/make-icons.py` — ساخت دوباره آیکون‌های PWA.

## لایسنس

MIT — فایل [LICENSE](LICENSE) را ببینید.

---

## Me
[![Telegram](https://img.shields.io/badge/Telegram-erffan__hub-blue?style=for-the-badge&logo=telegram)](https://t.me/erffan_hub)
[![Twitter](https://img.shields.io/badge/Twitter-@Erffanhub__00-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Erffanhub_00)
[![Gist](https://img.shields.io/badge/Gist-Profile-000000?style=for-the-badge&logo=github)](https://gist.github.com/erffanhub-00)
[![Github](https://img.shields.io/badge/Github-Profile-000000?style=for-the-badge&logo=github)](https://github.com/erffanhub-00)
