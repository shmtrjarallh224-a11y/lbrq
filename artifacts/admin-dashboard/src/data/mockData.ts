// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | "pending_driver" | "driver_accepted" | "price_pending" | "payment_pending"
  | "confirmed" | "packed" | "in_transit" | "approaching" | "arriving"
  | "loaded" | "on_the_way" | "destination_reached" | "delivered" | "cancelled";

export type OrderType = "transport" | "parcel";

export type PaymentStatus = "paid" | "pending" | "under_review" | "rejected";

export type PaymentMethod =
  | "jawali" | "flooss" | "mobile_money" | "jeeb" | "one_cash" | "cash" | "bank_light";

export type UserRole =
  | "super_admin" | "operations_manager" | "accountant" | "customer_service" | "system_monitor";

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface Payment {
  status: PaymentStatus;
  method?: PaymentMethod;
  transactionId?: string;
  amount?: number;
  commission?: number;
  netAmount?: number;
  paidAt?: string;
  receiptUrl?: string;
  notes?: string;
}

export interface Order {
  id: string;
  trackingCode: string;
  type: OrderType;
  from: string;
  to: string;
  status: OrderStatus;
  createdAt: string;
  customerName: string;
  customerId: string;
  driverName?: string;
  driverId?: string;
  price?: number;
  weight?: number;
  cargoDescription?: string;
  payment?: Payment;
  distanceKm?: number;
  recipientName?: string;
  recipientPhone?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  governorate: string;
  ordersCount: number;
  totalSpent: number;
  joinedAt: string;
  status: "active" | "suspended";
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  email: string;
  governorate: string;
  vehicleType: "trailer" | "large_truck" | "medium_truck" | "pickup";
  licensePlate: string;
  rating: number;
  tripsCount: number;
  totalEarned: number;
  verified: boolean;
  status: "active" | "suspended" | "pending";
  joinedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username: string;
  password: string;
  role: UserRole;
  lastLogin?: string;
  twoFactorEnabled?: boolean;
  status: "active" | "suspended";
  joinedAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  target?: string;
  timestamp: string;
  ip: string;
  device: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const COMMISSION_RATE = 0.065;

export const PRICE_PER_KM_DEFAULT = 35;

export const GOVERNORATES = [
  "أمانة العاصمة", "صنعاء", "عدن", "تعز", "حضرموت", "الحديدة",
  "إب", "ذمار", "حجة", "المهرة", "شبوة", "مأرب", "الجوف",
  "لحج", "أبين", "البيضاء", "الضالع", "ريمة", "المحويت",
  "عمران", "صعدة", "الحجة"
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_driver: "بانتظار وكيل",
  driver_accepted: "قبل الوكيل",
  price_pending: "تسعيرة بانتظار العميل",
  payment_pending: "بانتظار الدفع",
  confirmed: "تم التأكيد",
  packed: "تم التعبئة",
  in_transit: "في الطريق",
  approaching: "قريب من الوصول",
  arriving: "وصل لمكتب الوكيل",
  loaded: "تم التحميل",
  on_the_way: "في الطريق للمستلم",
  destination_reached: "وصل للمستلم",
  delivered: "تم التسليم",
  cancelled: "ملغى",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending_driver: "bg-amber-100 text-amber-800",
  driver_accepted: "bg-purple-100 text-purple-800",
  price_pending: "bg-yellow-100 text-yellow-800",
  payment_pending: "bg-orange-100 text-orange-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  packed: "bg-teal-100 text-teal-800",
  in_transit: "bg-blue-100 text-blue-800",
  approaching: "bg-sky-100 text-sky-800",
  arriving: "bg-cyan-100 text-cyan-800",
  loaded: "bg-lime-100 text-lime-800",
  on_the_way: "bg-indigo-100 text-indigo-800",
  destination_reached: "bg-violet-100 text-violet-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "تم الدفع",
  pending: "بانتظار الدفع",
  under_review: "قيد المراجعة",
  rejected: "مرفوض",
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  under_review: "bg-orange-100 text-orange-800 border-orange-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  jawali: "جوالي",
  flooss: "فلوسك",
  mobile_money: "موبايل موني",
  jeeb: "جيب",
  one_cash: "ون كاش",
  cash: "كاش",
  bank_light: "بنكي لايت",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "المدير العام",
  operations_manager: "مدير العمليات",
  accountant: "المحاسب",
  customer_service: "موظف خدمة العملاء",
  system_monitor: "مراقب النظام",
};

export const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: "bg-red-100 text-red-800",
  operations_manager: "bg-blue-100 text-blue-800",
  accountant: "bg-green-100 text-green-800",
  customer_service: "bg-purple-100 text-purple-800",
  system_monitor: "bg-gray-100 text-gray-800",
};

export const VEHICLE_LABELS = {
  trailer: "قاطرة",
  large_truck: "شاحنة كبيرة",
  medium_truck: "شاحنة متوسطة",
  pickup: "ديانة",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const names = [
  "أحمد علي الشرجبي", "محمد حسين القيسي", "عمر عبدالله الحمدي",
  "خالد محمد المقطري", "عبدالله أحمد الزبيدي", "يوسف علي العمري",
  "إبراهيم حسن السياغي", "طارق محمود الأهنومي", "سالم عبدالعزيز العمودي",
  "ناصر علي العريقي", "فيصل حمود القحطاني", "وليد عمر السنباني",
  "منير عبده العواضي", "صالح محمد العيسائي", "جمال أحمد الرئيسي",
  "كريم حسين ربيع", "مصطفى علي الوصابي", "رضا محمد بامحمد"
];

const phones = [
  "777123456", "777234567", "777345678", "777456789", "777567890",
  "775111222", "775333444", "775555666", "773777888", "773999000",
  "771000111", "771222333", "770444555", "770666777", "779888999",
  "778001122", "777223344", "776445566"
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function dateStr(daysAgo: number, hoursAgo = 0): string {
  const d = new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000);
  return d.toISOString();
}

function dateStrShort(daysAgo: number): string {
  return dateStr(daysAgo).split("T")[0];
}

// ─── Admin Users ──────────────────────────────────────────────────────────────

export const ADMIN_USERS: AdminUser[] = [
  {
    id: "admin-1", name: "أحمد محمد العمري", email: "admin@albarq.ye",
    username: "admin", password: "admin123", role: "super_admin",
    lastLogin: dateStr(0, 2), twoFactorEnabled: true, status: "active", joinedAt: dateStrShort(365),
  },
  {
    id: "admin-2", name: "محمد علي القيسي", email: "ops@albarq.ye",
    username: "ops", password: "ops123", role: "operations_manager",
    lastLogin: dateStr(0, 5), twoFactorEnabled: false, status: "active", joinedAt: dateStrShort(200),
  },
  {
    id: "admin-3", name: "فاطمة أحمد السياغي", email: "acc@albarq.ye",
    username: "acc", password: "acc123", role: "accountant",
    lastLogin: dateStr(1, 3), twoFactorEnabled: true, status: "active", joinedAt: dateStrShort(180),
  },
  {
    id: "admin-4", name: "خالد عبدالله المقطري", email: "cs@albarq.ye",
    username: "cs", password: "cs123", role: "customer_service",
    lastLogin: dateStr(0, 8), twoFactorEnabled: false, status: "active", joinedAt: dateStrShort(120),
  },
  {
    id: "admin-5", name: "رائد محمد الحمدي", email: "monitor@albarq.ye",
    username: "monitor", password: "monitor123", role: "system_monitor",
    lastLogin: dateStr(2, 0), twoFactorEnabled: false, status: "active", joinedAt: dateStrShort(90),
  },
];

// ─── Customers ────────────────────────────────────────────────────────────────

export const CUSTOMERS: Customer[] = names.slice(0, 14).map((name, i) => ({
  id: `cust-${i + 1}`,
  name,
  phone: phones[i],
  email: `user${i + 1}@albarq.ye`,
  governorate: randomFrom(GOVERNORATES),
  ordersCount: Math.floor(Math.random() * 12) + 1,
  totalSpent: Math.floor(Math.random() * 80000) + 5000,
  joinedAt: dateStrShort(Math.floor(Math.random() * 180)),
  status: i < 12 ? "active" : "suspended",
}));

// ─── Agents ───────────────────────────────────────────────────────────────────

const vehicleTypes: Agent["vehicleType"][] = ["trailer", "large_truck", "medium_truck", "pickup"];
export const AGENTS: Agent[] = names.slice(0, 12).map((name, i) => ({
  id: `agent-${i + 1}`,
  name,
  phone: phones[i + 6],
  email: `driver${i + 1}@albarq.ye`,
  governorate: GOVERNORATES[i % GOVERNORATES.length],
  vehicleType: vehicleTypes[i % 4],
  licensePlate: `${String.fromCharCode(0x0623 + i)} ${String.fromCharCode(0x0628 + i)} ${1000 + i * 111}`,
  rating: +(4.2 + Math.random() * 0.7).toFixed(1),
  tripsCount: Math.floor(Math.random() * 200) + 10,
  totalEarned: Math.floor(Math.random() * 600000) + 50000,
  verified: i < 9,
  status: i < 10 ? "active" : i < 11 ? "pending" : "suspended",
  joinedAt: dateStrShort(Math.floor(Math.random() * 240)),
}));

// ─── Orders ───────────────────────────────────────────────────────────────────

const paymentMethods: PaymentMethod[] = ["jawali", "flooss", "mobile_money", "jeeb", "one_cash", "cash", "bank_light"];

const statuses: OrderStatus[] = [
  "pending_driver", "driver_accepted", "price_pending", "payment_pending",
  "confirmed", "in_transit", "arriving", "delivered", "delivered", "delivered", "cancelled"
];

function buildPayment(status: OrderStatus, price?: number): Payment | undefined {
  if (!price) return undefined;
  const commission = Math.round(price * COMMISSION_RATE);
  const netAmount = price - commission;

  if (status === "delivered") {
    return {
      status: "paid",
      method: randomFrom(paymentMethods),
      transactionId: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      amount: price,
      commission,
      netAmount,
      paidAt: dateStr(2, 4),
    };
  }
  if (status === "payment_pending") {
    return { status: "pending", amount: price, commission, netAmount };
  }
  if (status === "confirmed" || status === "packed" || status === "in_transit" || status === "approaching" || status === "arriving") {
    const rnd = Math.random();
    if (rnd < 0.6) {
      return {
        status: "paid",
        method: randomFrom(paymentMethods),
        transactionId: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        amount: price,
        commission,
        netAmount,
        paidAt: dateStr(3, 6),
      };
    }
    if (rnd < 0.85) {
      return { status: "under_review", amount: price, commission, netAmount };
    }
    return { status: "pending", amount: price, commission, netAmount };
  }
  return undefined;
}

export const ORDERS: Order[] = Array.from({ length: 52 }, (_, i) => {
  const type: OrderType = Math.random() > 0.4 ? "parcel" : "transport";
  const status = statuses[i % statuses.length];
  const customer = CUSTOMERS[i % CUSTOMERS.length];
  const agent = AGENTS[i % AGENTS.length];
  const hasDriver = !["pending_driver", "cancelled"].includes(status);
  const hasPrice = !["pending_driver", "driver_accepted", "cancelled"].includes(status);
  const price = hasPrice ? Math.floor(Math.random() * 15000) + 2000 : undefined;
  const distanceKm = Math.floor(Math.random() * 300) + 50;

  return {
    id: `ord-${i + 1}`,
    trackingCode: `BR-2024-${String(100 + i).padStart(5, "0")}`,
    type,
    from: GOVERNORATES[i % GOVERNORATES.length],
    to: GOVERNORATES[(i + 5) % GOVERNORATES.length],
    status,
    createdAt: dateStrShort(i),
    customerName: customer.name,
    customerId: customer.id,
    driverName: hasDriver ? agent.name : undefined,
    driverId: hasDriver ? agent.id : undefined,
    price,
    weight: type === "parcel" ? Math.floor(Math.random() * 30) + 1 : undefined,
    cargoDescription: type === "transport" ? "حديد ومواد بناء" : "ملابس وأغراض شخصية",
    payment: buildPayment(status, price),
    distanceKm,
    recipientName: type === "parcel" ? randomFrom(names) : undefined,
    recipientPhone: type === "parcel" ? randomFrom(phones) : undefined,
  };
});

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export const STATS = {
  totalOrders: ORDERS.length,
  activeOrders: ORDERS.filter(o => !["delivered", "cancelled"].includes(o.status)).length,
  deliveredOrders: ORDERS.filter(o => o.status === "delivered").length,
  cancelledOrders: ORDERS.filter(o => o.status === "cancelled").length,
  totalRevenue: ORDERS.filter(o => o.payment?.status === "paid").reduce((s, o) => s + (o.payment?.amount ?? 0), 0),
  totalCommission: ORDERS.filter(o => o.payment?.status === "paid").reduce((s, o) => s + (o.payment?.commission ?? 0), 0),
  totalCustomers: CUSTOMERS.length,
  totalAgents: AGENTS.length,
  verifiedAgents: AGENTS.filter(a => a.verified).length,
  pendingAgents: AGENTS.filter(a => a.status === "pending").length,
  pendingPayments: ORDERS.filter(o => o.payment?.status === "pending").length,
  underReviewPayments: ORDERS.filter(o => o.payment?.status === "under_review").length,
};

// ─── Wallet ───────────────────────────────────────────────────────────────────

export const WALLET_BALANCE = STATS.totalCommission;

export const WALLET_TRANSACTIONS = ORDERS
  .filter(o => o.payment?.status === "paid")
  .map((o, i) => ({
    id: `wt-${i + 1}`,
    orderId: o.id,
    trackingCode: o.trackingCode,
    type: "commission" as const,
    amount: o.payment!.commission!,
    description: `عمولة ${o.type === "parcel" ? "طرد" : "نقلة"} ${o.trackingCode}`,
    date: o.payment!.paidAt!,
    method: o.payment!.method!,
    agentName: o.driverName,
    netAmount: o.payment!.netAmount!,
  }));

// ─── Chart Data ───────────────────────────────────────────────────────────────

export const MONTHLY_ORDERS = [
  { month: "يوليو",    orders: 18, revenue: 85000,  commission: 5525 },
  { month: "أغسطس",   orders: 24, revenue: 112000, commission: 7280 },
  { month: "سبتمبر",  orders: 31, revenue: 148000, commission: 9620 },
  { month: "أكتوبر",  orders: 28, revenue: 135000, commission: 8775 },
  { month: "نوفمبر",  orders: 38, revenue: 183000, commission: 11895 },
  { month: "ديسمبر",  orders: 52, revenue: 247000, commission: 16055 },
];

export const GOVERNORATE_REVENUE = [
  { name: "أمانة العاصمة", revenue: 134000, orders: 18 },
  { name: "عدن",            revenue: 98000,  orders: 14 },
  { name: "تعز",            revenue: 74000,  orders: 11 },
  { name: "حضرموت",         revenue: 61000,  orders: 8  },
  { name: "الحديدة",        revenue: 45000,  orders: 6  },
  { name: "إب",             revenue: 32000,  orders: 5  },
];

export const ORDER_TYPE_DATA = [
  { name: "طرود",        value: ORDERS.filter(o => o.type === "parcel").length    },
  { name: "نقليات كاملة", value: ORDERS.filter(o => o.type === "transport").length },
];

// ─── Activity Logs ────────────────────────────────────────────────────────────

const activityTypes = [
  { action: "login",         label: "تسجيل دخول",       emoji: "🔐" },
  { action: "order_edit",    label: "تعديل طلب",         emoji: "✏️" },
  { action: "order_cancel",  label: "إلغاء طلب",         emoji: "❌" },
  { action: "agent_verify",  label: "توثيق وكيل",        emoji: "✅" },
  { action: "agent_suspend", label: "إيقاف وكيل",        emoji: "🚫" },
  { action: "payment_confirm","label": "تأكيد دفع",      emoji: "💰" },
  { action: "payment_reject","label": "رفض دفع",         emoji: "⛔" },
  { action: "customer_suspend","label":"إيقاف عميل",     emoji: "👤" },
  { action: "backup",        label: "نسخ احتياطي",       emoji: "💾" },
  { action: "logout",        label: "تسجيل خروج",        emoji: "🚪" },
];

const devices = ["حاسوب - Chrome", "جوال - Safari", "حاسوب - Firefox", "جوال - Chrome"];
const ips = ["192.168.1.10", "10.0.0.5", "172.16.0.22", "192.168.0.100"];

export const ACTIVITY_LOGS: ActivityLog[] = Array.from({ length: 60 }, (_, i) => {
  const admin = ADMIN_USERS[i % ADMIN_USERS.length];
  const act = activityTypes[i % activityTypes.length];
  const order = ORDERS[i % ORDERS.length];
  return {
    id: `log-${i + 1}`,
    userId: admin.id,
    userName: admin.name,
    userRole: admin.role,
    action: act.action,
    details: `${act.label} — ${order.trackingCode}`,
    target: order.trackingCode,
    timestamp: dateStr(Math.floor(i / 4), i % 24),
    ip: ips[i % ips.length],
    device: devices[i % devices.length],
  };
});

// ─── Live Activity Feed ───────────────────────────────────────────────────────

export const RECENT_ACTIVITY = [
  { id: 1, type: "new_order",    text: "طلب نقلة جديد من صنعاء إلى عدن",       time: "منذ 3 دقائق",  icon: "📦" },
  { id: 2, type: "driver_accepted",text: "وكيل قبل طلب رقم BR-2024-00148",    time: "منذ 7 دقائق",  icon: "✅" },
  { id: 3, type: "price_set",    text: "تسعيرة 12,500 ر.ي أُرسلت للعميل",      time: "منذ 15 دقيقة", icon: "💰" },
  { id: 4, type: "payment",      text: "دفع ناجح عبر جوالي — BR-2024-00133",   time: "منذ 22 دقيقة", icon: "✔️" },
  { id: 5, type: "new_agent",    text: "وكيل جديد انضم — قاطرة — صنعاء",       time: "منذ 28 دقيقة", icon: "🚛" },
  { id: 6, type: "delivered",    text: "تم تسليم شحنة BR-2024-00131 بنجاح",    time: "منذ 42 دقيقة", icon: "🎯" },
  { id: 7, type: "cancelled",    text: "عميل ألغى طلب BR-2024-00143",           time: "منذ ساعة",     icon: "❌" },
  { id: 8, type: "customer_join",text: "عميل جديد سجل من حضرموت",              time: "منذ ساعتين",   icon: "👤" },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: "order" | "payment" | "agent" | "system" | "alert";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export const NOTIFICATIONS: Notification[] = [
  { id:"n1", type:"payment", title:"دفع جديد بانتظار المراجعة", body:"العميل أحمد الشرجبي أرسل إيصال دفع لطلب BR-2024-00145", timestamp: dateStr(0,1), read:false },
  { id:"n2", type:"agent",   title:"وكيل جديد يطلب التوثيق",   body:"محمد القيسي انضم بديانة — صنعاء. بانتظار المراجعة والتوثيق.", timestamp: dateStr(0,3), read:false },
  { id:"n3", type:"order",   title:"طلب ملغى من العميل",       body:"عمر الحمدي ألغى طلب النقلة BR-2024-00141 قبل تعيين الوكيل", timestamp: dateStr(0,4), read:false },
  { id:"n4", type:"payment", title:"دفع مرفوض — مراجعة مطلوبة", body:"تم رفض إيصال دفع طلب BR-2024-00138 بسبب بيانات غير مطابقة", timestamp: dateStr(0,6), read:true },
  { id:"n5", type:"system",  title:"نسخ احتياطي مكتمل",        body:"تم حفظ النسخة الاحتياطية اليومية بنجاح — الحجم: 4.2 MB", timestamp: dateStr(1,0), read:true },
  { id:"n6", type:"alert",   title:"محاولة دخول مشبوهة",       body:"محاولة تسجيل دخول فاشلة 3 مرات لحساب ops@albarq.ye", timestamp: dateStr(1,2), read:true },
  { id:"n7", type:"order",   title:"وكيل وصل للوجهة",          body:"الوكيل ناصر العريقي وصل لعدن — شحنة BR-2024-00129", timestamp: dateStr(1,5), read:true },
  { id:"n8", type:"payment", title:"دفع مكتمل بنجاح",          body:"تم استلام 15,000 ر.ي عبر جوالي لطلب BR-2024-00122", timestamp: dateStr(2,0), read:true },
];
