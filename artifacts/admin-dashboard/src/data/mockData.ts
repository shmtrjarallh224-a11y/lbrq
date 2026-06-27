export type OrderStatus =
  | "pending_driver" | "driver_accepted" | "price_pending"
  | "confirmed" | "in_transit" | "arriving" | "delivered" | "cancelled";

export type OrderType = "transport" | "parcel";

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
  confirmed: "تم التأكيد",
  in_transit: "في الطريق",
  arriving: "قيد الوصول",
  delivered: "تم التسليم",
  cancelled: "ملغى",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending_driver: "bg-amber-100 text-amber-800",
  driver_accepted: "bg-purple-100 text-purple-800",
  price_pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  in_transit: "bg-blue-100 text-blue-800",
  arriving: "bg-cyan-100 text-cyan-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export const VEHICLE_LABELS = {
  trailer: "قاطرة",
  large_truck: "شاحنة كبيرة",
  medium_truck: "شاحنة متوسطة",
  pickup: "ديانة",
};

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

function dateStr(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86400000);
  return d.toISOString().split("T")[0];
}

// --- Customers ---
export const CUSTOMERS: Customer[] = names.slice(0, 14).map((name, i) => ({
  id: `cust-${i + 1}`,
  name,
  phone: phones[i],
  email: `user${i + 1}@albarq.ye`,
  governorate: randomFrom(GOVERNORATES),
  ordersCount: Math.floor(Math.random() * 12) + 1,
  totalSpent: Math.floor(Math.random() * 80000) + 5000,
  joinedAt: dateStr(Math.floor(Math.random() * 180)),
  status: i < 12 ? "active" : "suspended",
}));

// --- Agents ---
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
  joinedAt: dateStr(Math.floor(Math.random() * 240)),
}));

// --- Orders ---
const statuses: OrderStatus[] = [
  "pending_driver", "driver_accepted", "price_pending", "confirmed",
  "in_transit", "arriving", "delivered", "delivered", "delivered", "cancelled"
];

export const ORDERS: Order[] = Array.from({ length: 52 }, (_, i) => {
  const type: OrderType = Math.random() > 0.4 ? "parcel" : "transport";
  const status = statuses[i % statuses.length];
  const customer = CUSTOMERS[i % CUSTOMERS.length];
  const agent = AGENTS[i % AGENTS.length];
  const hasDriver = !["pending_driver", "cancelled"].includes(status);
  const isDelivered = status === "delivered";
  return {
    id: `ord-${i + 1}`,
    trackingCode: `WS-2024-${String(100 + i).padStart(5, "0")}`,
    type,
    from: GOVERNORATES[i % GOVERNORATES.length],
    to: GOVERNORATES[(i + 5) % GOVERNORATES.length],
    status,
    createdAt: dateStr(i),
    customerName: customer.name,
    customerId: customer.id,
    driverName: hasDriver ? agent.name : undefined,
    driverId: hasDriver ? agent.id : undefined,
    price: isDelivered ? Math.floor(Math.random() * 15000) + 2000 : undefined,
    weight: type === "parcel" ? Math.floor(Math.random() * 30) + 1 : undefined,
    cargoDescription: type === "transport" ? "حديد ومواد بناء" : "ملابس وأغراض شخصية",
  };
});

// --- KPIs ---
export const STATS = {
  totalOrders: ORDERS.length,
  activeOrders: ORDERS.filter(o => !["delivered","cancelled"].includes(o.status)).length,
  deliveredOrders: ORDERS.filter(o => o.status === "delivered").length,
  cancelledOrders: ORDERS.filter(o => o.status === "cancelled").length,
  totalRevenue: ORDERS.filter(o => o.price).reduce((s, o) => s + (o.price ?? 0), 0),
  totalCustomers: CUSTOMERS.length,
  totalAgents: AGENTS.length,
  verifiedAgents: AGENTS.filter(a => a.verified).length,
  pendingAgents: AGENTS.filter(a => a.status === "pending").length,
};

// --- Chart data ---
export const MONTHLY_ORDERS = [
  { month: "يوليو", orders: 18, revenue: 85000 },
  { month: "أغسطس", orders: 24, revenue: 112000 },
  { month: "سبتمبر", orders: 31, revenue: 148000 },
  { month: "أكتوبر", orders: 28, revenue: 135000 },
  { month: "نوفمبر", orders: 38, revenue: 183000 },
  { month: "ديسمبر", orders: 52, revenue: 247000 },
];

export const GOVERNORATE_REVENUE = [
  { name: "أمانة العاصمة", revenue: 134000, orders: 18 },
  { name: "عدن", revenue: 98000, orders: 14 },
  { name: "تعز", revenue: 74000, orders: 11 },
  { name: "حضرموت", revenue: 61000, orders: 8 },
  { name: "الحديدة", revenue: 45000, orders: 6 },
  { name: "إب", revenue: 32000, orders: 5 },
];

export const ORDER_TYPE_DATA = [
  { name: "طرود", value: ORDERS.filter(o => o.type === "parcel").length },
  { name: "نقليات كاملة", value: ORDERS.filter(o => o.type === "transport").length },
];

export const RECENT_ACTIVITY = [
  { id: 1, type: "new_order", text: "طلب نقلة جديد من صنعاء إلى عدن", time: "منذ 3 دقائق", icon: "📦" },
  { id: 2, type: "driver_accepted", text: "وكيل قبل طلب رقم WS-2024-00148", time: "منذ 7 دقائق", icon: "✅" },
  { id: 3, type: "price_set", text: "تسعيرة 12,500 ر.ي أُرسلت للعميل", time: "منذ 15 دقيقة", icon: "💰" },
  { id: 4, type: "new_agent", text: "وكيل جديد انضم — قاطرة — صنعاء", time: "منذ 28 دقيقة", icon: "🚛" },
  { id: 5, type: "delivered", text: "تم تسليم شحنة WS-2024-00131 بنجاح", time: "منذ 42 دقيقة", icon: "🎯" },
  { id: 6, type: "cancelled", text: "عميل ألغى طلب WS-2024-00143", time: "منذ ساعة", icon: "❌" },
  { id: 7, type: "customer_join", text: "عميل جديد سجل من حضرموت", time: "منذ ساعتين", icon: "👤" },
];
