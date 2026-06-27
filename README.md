# منصة البرق — منصة النقل والشحن الذكية (Al-Barq)

منصة لوجستية يمنية متكاملة تربط محافظات الجمهورية بشبكة نقل وشحن آمنة، وتتكوّن من:

- **تطبيق العميل + الوكيل** (موبايل — Expo / React Native)
- **لوحة التحكم الإدارية** (ويب — React + Vite)
- **الخادم (Backend)** — Express 5 + REST API
- **قاعدة البيانات** — PostgreSQL + Drizzle ORM

> هذا المشروع مملوك بالكامل لصاحب المشروع. كل الأكواد وقاعدة البيانات والملفات قابلة للنقل لأي استضافة دون الرجوع للمطوّر.

---

## 1. المتطلبات (Prerequisites)

| الأداة | الإصدار الموصى به |
|---|---|
| Node.js | 24.x |
| pnpm | 10.x (`npm install -g pnpm`) |
| PostgreSQL | 15+ |

---

## 2. هيكل المشروع (Project structure)

```
.
├── artifacts/
│   ├── mobile/            # تطبيق العميل والوكيل (Expo)
│   ├── admin-dashboard/   # لوحة التحكم الإدارية (Vite + React)
│   └── api-server/        # الخادم (Express + REST API)
├── lib/
│   ├── db/                # مخطط قاعدة البيانات (Drizzle ORM)
│   ├── api-spec/          # مواصفات OpenAPI
│   ├── api-zod/           # مخططات التحقق (Zod) المولّدة
│   └── api-client-react/  # خطافات React Query المولّدة
├── scripts/               # سكربتات مساعدة (إدخال البيانات التجريبية)
├── delivery/
│   ├── database.sql       # إنشاء قاعدة البيانات من الصفر (CREATE TABLE/INDEX/ALTER)
│   └── backup.sql         # نسخة احتياطية كاملة (الجداول + البيانات)
├── .env.example           # نموذج متغيرات البيئة
└── README.md
```

---

## 3. التثبيت (Installation)

```bash
# 1) تثبيت كل الحزم
pnpm install

# 2) إعداد متغيرات البيئة
cp .env.example .env
# ثم عدّل .env وضع DATABASE_URL الصحيح
```

---

## 4. إعداد قاعدة البيانات (Database setup)

لديك ثلاث طرق — اختر واحدة:

### الطريقة (أ): إنشاء من الصفر ثم الدفع عبر Drizzle (موصى به للتطوير)

```bash
# إنشاء قاعدة بيانات فارغة
createdb albarq

# دفع المخطط من تعريفات Drizzle مباشرة
pnpm --filter @workspace/db run push

# إدخال البيانات التجريبية
pnpm --filter @workspace/scripts run seed
```

### الطريقة (ب): الإنشاء من ملف database.sql

```bash
createdb albarq
psql "$DATABASE_URL" -f delivery/database.sql      # إنشاء الجداول والعلاقات والفهارس
pnpm --filter @workspace/scripts run seed          # (اختياري) إدخال بيانات تجريبية
```

### الطريقة (ج): استعادة النسخة الاحتياطية الكاملة (الجداول + البيانات)

```bash
createdb albarq
psql "$DATABASE_URL" -f delivery/backup.sql        # يستعيد كل شيء دفعة واحدة
```

---

## 5. تشغيل الخادم (Run the server)

```bash
pnpm --filter @workspace/api-server run dev
# الخادم يستمع على المنفذ المحدد في PORT (افتراضياً 8080)
# نقطة الفحص الصحي: GET /api/healthz
```

### أهم نقاط الـ API

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/api/healthz` | فحص صحة الخادم |
| GET | `/api/stats` | مؤشرات لوحة التحكم (KPIs) |
| GET/POST/PATCH | `/api/customers` | العملاء |
| GET/POST/PATCH | `/api/agents` | الوكلاء / السائقون |
| GET/POST/PATCH | `/api/orders` | الطلبات |
| GET | `/api/orders/:id` | تفاصيل طلب (مراحل + مزايدات + دفع + مواقع + محادثة) |
| GET | `/api/track/:code` | تتبع شحنة بكود التتبع |
| GET/POST/PATCH | `/api/payments` | المدفوعات |
| GET | `/api/wallets` | المحافظ |
| GET | `/api/wallet-transactions` | حركات المحافظ |
| GET | `/api/commissions` | العمولات |
| GET/POST | `/api/notifications` | الإشعارات |
| GET/POST | `/api/orders/:orderId/messages` | محادثات الطلب |

---

## 6. تشغيل التطبيقات (Run the apps)

### لوحة التحكم (ويب)

```bash
pnpm --filter @workspace/admin-dashboard run dev
```

### تطبيق الموبايل (Expo)

```bash
pnpm --filter @workspace/mobile run dev
# امسح رمز QR بتطبيق Expo Go على جوالك
```

---

## 7. الجداول والعلاقات (Database schema)

| الجدول | الوصف |
|---|---|
| `customers` | العملاء |
| `agents` | الوكلاء / السائقون |
| `admin_users` | موظفو لوحة التحكم (5 أدوار صلاحيات) |
| `orders` | الطلبات (نقلات كاملة + طرود) |
| `order_bids` | مزايدات السائقين على النقلات |
| `order_timeline` | مراحل تتبع كل طلب |
| `locations` | المواقع الجغرافية (انطلاق/وجهة/حالي) |
| `payments` | المدفوعات |
| `wallets` | المحافظ (المنصة + الوكلاء) |
| `wallet_transactions` | حركات المحافظ |
| `commissions` | العمولات (6.5%) |
| `notifications` | الإشعارات |
| `chat_messages` | المحادثات بين العميل والوكيل |
| `activity_logs` | سجل نشاط لوحة التحكم |

كل العلاقات (Foreign Keys) والفهارس (Indexes) معرّفة في `delivery/database.sql`.

---

## 8. حسابات الدخول التجريبية (Demo accounts)

> **هام للأمان:** كل الحسابات التجريبية تستخدم كلمة المرور `Albarq@2024`. **غيّرها فوراً** بعد أول تسجيل دخول في بيئة الإنتاج.

| النوع | المعرّف | كلمة المرور |
|---|---|---|
| مدير عام (لوحة التحكم) | `admin` | `Albarq@2024` |
| مدير عمليات | `operations` | `Albarq@2024` |
| محاسب | `accountant` | `Albarq@2024` |
| خدمة عملاء | `support` | `Albarq@2024` |
| مراقب نظام | `monitor` | `Albarq@2024` |
| عميل (موبايل) | الهاتف `777123456` | `Albarq@2024` |
| وكيل (موبايل) | الهاتف `775111222` | `Albarq@2024` |

لا توجد أي حسابات شخصية للمطوّر — جميع الحسابات عامة باسم الشركة.

---

## 9. الخرائط والإشعارات والدفع (Maps, notifications, payments)

- **الخرائط:** يستخدم التطبيق حالياً **OpenStreetMap / Nominatim** المجانية — **لا يتطلب مفتاح API**. لترقية لخدمة مدفوعة (Google Maps / Mapbox) ضع المفتاح في `MAP_API_KEY` بملف `.env`.
- **الإشعارات:** الهيكل جاهز؛ لتفعيل الإشعارات الحقيقية أضف `EXPO_ACCESS_TOKEN` أو `FCM_SERVER_KEY`.
- **بوابات الدفع:** لا توجد بوابة دفع متصلة حالياً (طرق الدفع معرّفة كبيانات: جوالي، فلوسك، جيب، ون كاش...). عند التكامل ضع المفاتيح في `PAYMENT_GATEWAY_*` بملف `.env`.
- **البريد الإلكتروني:** لا يوجد مزوّد بريد متصل حالياً. عند التكامل (SMTP / SendGrid / Mailgun) املأ متغيرات `SMTP_*` أو `SENDGRID_API_KEY` بملف `.env`.

> **بصراحة وأمانة:** لا توجد أي مفاتيح خدمات حقيقية في هذا المشروع (لا خرائط مدفوعة، ولا دفع، ولا بريد، ولا إشعارات). كل الحقول أعلاه فارغة في `.env.example` وجاهزة لتضع مفاتيحك عند التكامل مستقبلاً. السر الوحيد المُستخدم حالياً هو `SESSION_SECRET`.

---

## 10. الأوامر المفيدة (Useful commands)

```bash
pnpm run typecheck                              # فحص الأنواع لكل الحزم
pnpm --filter @workspace/db run push           # دفع تغييرات المخطط (تطوير)
pnpm --filter @workspace/scripts run seed      # إعادة إدخال البيانات التجريبية
pnpm --filter @workspace/api-server run dev    # تشغيل الخادم
```

---

## 11. النسخ الاحتياطي والاستعادة (Backup & restore)

```bash
# إنشاء نسخة احتياطية جديدة
pg_dump "$DATABASE_URL" --no-owner --no-privileges > backup.sql

# الاستعادة
psql "$DATABASE_URL" -f backup.sql
```

---

## 12. ملاحظات الأمان والخطوات التالية الموصى بها (Security notes)

تم تطبيق التالي بالفعل:

- **كلمات المرور مشفّرة** بـ bcrypt في قاعدة البيانات ولا تُعاد أبداً في استجابات الـ API.
- **قيود تفرّد** على `payments.order_id` و`commissions.order_id` تمنع تكرار دفعة/عمولة لنفس الطلب.
- **حماية من الحذف العرضي**: حذف عميل لديه طلبات ممنوع (`ON DELETE RESTRICT`) للحفاظ على السجلات المالية.
- **مصالحة المحافظ**: رصيد كل محفظة = مجموع حركاتها (`balance == Σ transactions`).

خطوات موصى بها قبل الإطلاق للإنتاج:

- **إضافة مصادقة على الـ API**: نقاط الـ API الحالية مفتوحة (مناسبة للتطوير/التسليم). أضف middleware للمصادقة والصلاحيات (JWT / جلسات) قبل النشر العام.
- **تغيير كلمات المرور التجريبية** فوراً (انظر القسم 8).
- ضبط `SESSION_SECRET` و`JWT_SECRET` بقيم عشوائية قوية في بيئة الإنتاج.

## 13. الترخيص والملكية (Ownership)

المشروع وكامل الأكواد وقاعدة البيانات والملفات والتعديلات ملكٌ كامل لصاحب المشروع، ويُسلَّم بالكامل عند انتهاء العمل مع إمكانية نقله لأي استضافة مستقبلاً.
