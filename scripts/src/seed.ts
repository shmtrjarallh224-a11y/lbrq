// منصة البرق — سكربت إدخال بيانات تجريبية (Al-Barq seed script)
// يدخل بيانات واقعية لجميع الجداول. آمن لإعادة التشغيل (يفرّغ الجداول أولاً).
//
// التشغيل:  pnpm --filter @workspace/scripts run seed

import bcrypt from "bcryptjs";
import {
  pool,
  db,
  customersTable,
  agentsTable,
  adminUsersTable,
  ordersTable,
  orderBidsTable,
  orderTimelineTable,
  locationsTable,
  paymentsTable,
  walletsTable,
  walletTransactionsTable,
  commissionsTable,
  notificationsTable,
  chatMessagesTable,
  activityLogsTable,
} from "@workspace/db";

const COMMISSION_RATE = 0.065;

const GOVERNORATES = [
  "أمانة العاصمة", "صنعاء", "عدن", "تعز", "حضرموت", "الحديدة",
  "إب", "ذمار", "حجة", "المهرة", "شبوة", "مأرب", "الجوف",
  "لحج", "أبين", "البيضاء", "الضالع", "ريمة", "المحويت",
  "عمران", "صعدة",
];

const names = [
  "أحمد علي الشرجبي", "محمد حسين القيسي", "عمر عبدالله الحمدي",
  "خالد محمد المقطري", "عبدالله أحمد الزبيدي", "يوسف علي العمري",
  "إبراهيم حسن السياغي", "طارق محمود الأهنومي", "سالم عبدالعزيز العمودي",
  "ناصر علي العريقي", "فيصل حمود القحطاني", "وليد عمر السنباني",
  "منير عبده العواضي", "صالح محمد العيسائي", "جمال أحمد الرئيسي",
  "كريم حسين ربيع", "مصطفى علي الوصابي", "رضا محمد بامحمد",
];

const phones = [
  "777123456", "777234567", "777345678", "777456789", "777567890",
  "775111222", "775333444", "775555666", "773777888", "773999000",
  "771000111", "771222333", "770444555", "770666777", "779888999",
  "778001122", "777223344", "776445566",
];

const vehicleTypes = ["trailer", "large_truck", "medium_truck", "pickup"] as const;
const paymentMethods = [
  "jawali", "flooss", "mobile_money", "jeeb", "one_cash", "cash", "bank_light",
] as const;

function randomFrom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function daysAgo(d: number, h = 0): Date {
  return new Date(Date.now() - d * 86400000 - h * 3600000);
}

async function main() {
  console.log("🌱 بدء إدخال البيانات التجريبية لمنصة البرق...");

  // تفريغ الجداول (بالترتيب العكسي للعلاقات)
  await db.execute(`
    TRUNCATE TABLE
      activity_logs, chat_messages, notifications,
      wallet_transactions, wallets, commissions, payments,
      locations, order_timeline, order_bids, orders,
      admin_users, agents, customers
    RESTART IDENTITY CASCADE;
  `);
  console.log("🧹 تم تفريغ الجداول القديمة");

  const defaultHash = await bcrypt.hash("Albarq@2024", 10);

  // ─── موظفو لوحة التحكم (حسابات شركة عامة، بدون أي حساب مطوّر شخصي) ───────────
  const admins = await db
    .insert(adminUsersTable)
    .values([
      { name: "المدير العام", email: "admin@albarq.ye", username: "admin", passwordHash: defaultHash, role: "super_admin", twoFactorEnabled: true, status: "active", lastLogin: daysAgo(0, 2) },
      { name: "مدير العمليات", email: "ops@albarq.ye", username: "operations", passwordHash: defaultHash, role: "operations_manager", status: "active", lastLogin: daysAgo(0, 5) },
      { name: "المحاسب", email: "accountant@albarq.ye", username: "accountant", passwordHash: defaultHash, role: "accountant", twoFactorEnabled: true, status: "active", lastLogin: daysAgo(1, 3) },
      { name: "خدمة العملاء", email: "support@albarq.ye", username: "support", passwordHash: defaultHash, role: "customer_service", status: "active", lastLogin: daysAgo(0, 8) },
      { name: "مراقب النظام", email: "monitor@albarq.ye", username: "monitor", passwordHash: defaultHash, role: "system_monitor", status: "active", lastLogin: daysAgo(2) },
    ])
    .returning();
  console.log(`👤 ${admins.length} حسابات إدارية`);

  // ─── العملاء ─────────────────────────────────────────────────────────────
  const customers = await db
    .insert(customersTable)
    .values(
      names.slice(0, 14).map((name, i) => ({
        name,
        phone: phones[i],
        email: `customer${i + 1}@albarq.ye`,
        passwordHash: defaultHash,
        governorate: randomFrom(GOVERNORATES),
        ordersCount: Math.floor(Math.random() * 12) + 1,
        totalSpent: Math.floor(Math.random() * 80000) + 5000,
        status: (i < 13 ? "active" : "suspended") as "active" | "suspended",
      })),
    )
    .returning();
  console.log(`🧑‍💼 ${customers.length} عملاء`);

  // ─── الوكلاء / السائقون ──────────────────────────────────────────────────
  const agents = await db
    .insert(agentsTable)
    .values(
      names.slice(0, 12).map((name, i) => ({
        name,
        phone: phones[i + 6],
        email: `agent${i + 1}@albarq.ye`,
        passwordHash: defaultHash,
        governorate: GOVERNORATES[i % GOVERNORATES.length],
        vehicleType: vehicleTypes[i % 4],
        vehicleBodyType: (i % 2 === 0 ? "open" : "closed") as "open" | "closed",
        licensePlate: `${String.fromCharCode(0x0623 + i)} ${String.fromCharCode(0x0628 + i)} ${1000 + i * 111}`,
        rating: +(4.2 + Math.random() * 0.7).toFixed(1),
        tripsCount: Math.floor(Math.random() * 200) + 10,
        totalEarned: Math.floor(Math.random() * 600000) + 50000,
        verified: i < 9,
        status: (i < 10 ? "active" : i < 11 ? "pending" : "suspended") as
          | "active" | "pending" | "suspended",
      })),
    )
    .returning();
  console.log(`🚛 ${agents.length} وكلاء`);

  // محفظة المنصة + محافظ الوكلاء
  const [platformWallet] = await db
    .insert(walletsTable)
    .values({ ownerType: "platform", balance: 0 })
    .returning();
  const agentWallets = await db
    .insert(walletsTable)
    .values(agents.map((a) => ({ ownerType: "agent" as const, agentId: a.id, balance: 0 })))
    .returning();
  console.log(`💼 ${agentWallets.length + 1} محافظ`);

  // ─── الطلبات + ما يتبعها ─────────────────────────────────────────────────
  const statuses = [
    "pending_driver", "driver_accepted", "price_pending", "payment_pending",
    "confirmed", "in_transit", "arriving", "delivered", "delivered", "delivered", "cancelled",
  ] as const;

  let platformCommissionTotal = 0;
  let orderCount = 0;

  for (let i = 0; i < 52; i++) {
    const type = (Math.random() > 0.4 ? "parcel" : "transport") as "parcel" | "transport";
    const status = statuses[i % statuses.length];
    const customer = customers[i % customers.length];
    const agent = agents[i % agents.length];
    const hasDriver = !["pending_driver", "cancelled"].includes(status);
    const hasPrice = !["pending_driver", "driver_accepted", "cancelled"].includes(status);
    const price = hasPrice ? Math.floor(Math.random() * 15000) + 2000 : null;
    const commission = price ? Math.round(price * COMMISSION_RATE) : null;
    const netAmount = price && commission ? price - commission : null;
    const distanceKm = Math.floor(Math.random() * 300) + 50;
    const from = GOVERNORATES[i % GOVERNORATES.length];
    const to = GOVERNORATES[(i + 5) % GOVERNORATES.length];

    const [order] = await db
      .insert(ordersTable)
      .values({
        trackingCode: `BR-2024-${String(100 + i).padStart(5, "0")}`,
        type,
        fromGovernorate: from,
        toGovernorate: to,
        status,
        customerId: customer.id,
        agentId: hasDriver ? agent.id : null,
        vehicleType: type === "transport" ? agent.vehicleType : null,
        vehicleBodyType: type === "transport" ? "open" : null,
        cargoType: type === "transport" ? "building_materials" : null,
        cargoDescription: type === "transport" ? "حديد ومواد بناء" : "ملابس وأغراض شخصية",
        parcelSize: type === "parcel" ? "medium_carton" : null,
        pickupLocation: type === "parcel" ? "hada_office" : null,
        weight: type === "parcel" ? Math.floor(Math.random() * 30) + 1 : Math.floor(Math.random() * 1500) + 200,
        distanceKm,
        price,
        commission,
        netAmount,
        recipientName: type === "parcel" ? randomFrom(names) : null,
        recipientPhone: type === "parcel" ? randomFrom(phones) : null,
        isVerifiedDriver: hasDriver ? agent.verified : false,
        createdAt: daysAgo(i),
      })
      .returning();
    orderCount++;

    // المواقع (نقطة انطلاق + وجهة)
    await db.insert(locationsTable).values([
      { orderId: order.id, kind: "pickup", label: "نقطة الانطلاق", governorate: from },
      { orderId: order.id, kind: "dropoff", label: "الوجهة", governorate: to },
    ]);

    // مراحل التتبع
    const steps = type === "transport"
      ? ["pending_driver", "driver_accepted", "price_pending", "payment_pending", "confirmed", "in_transit", "arriving", "delivered"] as const
      : ["pending_driver", "driver_accepted", "price_pending", "payment_pending", "confirmed", "packed", "in_transit", "delivered"] as const;
    const curIdx = (steps as readonly string[]).indexOf(status);
    if (curIdx >= 0) {
      await db.insert(orderTimelineTable).values(
        steps.map((s, idx) => ({
          orderId: order.id,
          status: s,
          label: s,
          completed: idx < curIdx,
          current: idx === curIdx,
          eventTime: idx <= curIdx ? daysAgo(i, steps.length - idx) : null,
        })),
      );
    }

    // مزايدات السائقين على النقلات المعلّقة
    if (type === "transport" && status === "pending_driver") {
      const bidders = agents.slice(0, 3);
      await db.insert(orderBidsTable).values(
        bidders.map((b, bi) => ({
          orderId: order.id,
          agentId: b.id,
          driverName: b.name,
          region: b.governorate,
          vehicleType: b.vehicleType,
          price: 40000 + bi * 3000,
          estimatedHours: 16 + bi * 2,
          rating: b.rating,
          tripsCount: b.tripsCount,
          verified: b.verified,
        })),
      );
    }

    // المدفوعات + العمولات + حركات المحفظة
    if (price && commission && netAmount) {
      let payStatus: "paid" | "pending" | "under_review" | "rejected" = "pending";
      let paidAt: Date | null = null;
      let method: (typeof paymentMethods)[number] | null = null;
      if (status === "delivered") {
        payStatus = "paid"; paidAt = daysAgo(i, 4); method = randomFrom(paymentMethods);
      } else if (status === "payment_pending") {
        payStatus = "pending";
      } else if (["confirmed", "in_transit", "arriving"].includes(status)) {
        const r = Math.random();
        if (r < 0.6) { payStatus = "paid"; paidAt = daysAgo(i, 6); method = randomFrom(paymentMethods); }
        else if (r < 0.85) { payStatus = "under_review"; }
      }

      await db.insert(paymentsTable).values({
        orderId: order.id, status: payStatus, method, amount: price, commission, netAmount, paidAt,
        transactionId: payStatus === "paid" ? `TXN-${Math.floor(100000 + Math.random() * 900000)}` : null,
      });

      await db.insert(commissionsTable).values({
        orderId: order.id, rate: COMMISSION_RATE, amount: commission,
        status: payStatus === "paid" ? "collected" : "pending",
      });

      if (payStatus === "paid") {
        platformCommissionTotal += commission;
        // عمولة المنصة → محفظة المنصة
        await db.insert(walletTransactionsTable).values({
          walletId: platformWallet.id, orderId: order.id, type: "commission",
          amount: commission, netAmount, method,
          description: `عمولة ${type === "parcel" ? "طرد" : "نقلة"} ${order.trackingCode}`,
        });
        // صافي المبلغ → محفظة الوكيل
        const wallet = agentWallets.find((w) => w.agentId === order.agentId);
        if (wallet) {
          await db.insert(walletTransactionsTable).values({
            walletId: wallet.id, orderId: order.id, type: "credit",
            amount: netAmount, netAmount, method,
            description: `صافي ${type === "parcel" ? "طرد" : "نقلة"} ${order.trackingCode}`,
          });
        }
      }
    }

    // محادثة عينة لبعض الطلبات
    if (hasDriver && i % 5 === 0) {
      await db.insert(chatMessagesTable).values([
        { orderId: order.id, senderId: customer.id, senderName: customer.name, senderType: "customer", text: "السلام عليكم، متى تتوقع الوصول؟", createdAt: daysAgo(i, 3) },
        { orderId: order.id, senderId: agent.id, senderName: agent.name, senderType: "driver", text: "وعليكم السلام، خلال ساعتين إن شاء الله", createdAt: daysAgo(i, 2) },
      ]);
    }

    // إشعار للعميل
    await db.insert(notificationsTable).values({
      recipientType: "customer", recipientId: customer.id, orderId: order.id,
      type: "order", title: `تحديث على شحنتك ${order.trackingCode}`,
      body: `حالة الشحنة: ${status}`, read: i % 3 === 0, createdAt: daysAgo(i, 1),
    });
  }
  console.log(`📦 ${orderCount} طلب مع مدفوعات وعمولات ومواقع ومراحل تتبع`);

  // مصالحة أرصدة كل المحافظ مع مجموع حركاتها (balance == Σ transactions)
  await pool.query(`
    UPDATE wallets w
    SET balance = COALESCE(
      (SELECT SUM(t.amount) FROM wallet_transactions t WHERE t.wallet_id = w.id),
      0
    );
  `);

  // ─── إشعارات إدارية ──────────────────────────────────────────────────────
  await db.insert(notificationsTable).values([
    { recipientType: "admin", type: "payment", title: "دفع جديد بانتظار المراجعة", body: "وصل إيصال دفع جديد بحاجة لمراجعة", read: false, createdAt: daysAgo(0, 1) },
    { recipientType: "admin", type: "agent", title: "وكيل جديد يطلب التوثيق", body: "انضم وكيل جديد بانتظار المراجعة والتوثيق", read: false, createdAt: daysAgo(0, 3) },
    { recipientType: "admin", type: "system", title: "نسخة احتياطية مكتملة", body: "تم حفظ النسخة الاحتياطية اليومية بنجاح", read: true, createdAt: daysAgo(1) },
  ]);

  // ─── سجلات نشاط لوحة التحكم ──────────────────────────────────────────────
  const actions = ["login", "order_edit", "agent_verify", "payment_confirm", "logout"];
  const devices = ["حاسوب - Chrome", "جوال - Safari", "حاسوب - Firefox"];
  await db.insert(activityLogsTable).values(
    Array.from({ length: 30 }, (_, i) => {
      const admin = admins[i % admins.length];
      return {
        adminUserId: admin.id, userName: admin.name, userRole: admin.role,
        action: actions[i % actions.length], details: `${actions[i % actions.length]} — BR-2024-${String(100 + i).padStart(5, "0")}`,
        target: `BR-2024-${String(100 + i).padStart(5, "0")}`,
        ip: `192.168.1.${10 + (i % 40)}`, device: devices[i % devices.length],
        createdAt: daysAgo(Math.floor(i / 4), i % 24),
      };
    }),
  );
  console.log("📋 إشعارات وسجلات نشاط");

  console.log(`💰 إجمالي عمولات المنصة المحصّلة: ${platformCommissionTotal.toLocaleString()} ر.ي`);
  console.log("✅ اكتمل إدخال البيانات التجريبية بنجاح");
  await pool.end();
}

main().catch(async (err) => {
  console.error("❌ فشل إدخال البيانات:", err);
  await pool.end();
  process.exit(1);
});
