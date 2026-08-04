import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ShipmentStatus =
  | "pending_driver"
  | "driver_accepted"
  | "price_pending"
  | "payment_pending"   // في انتظار الدفع
  | "confirmed"
  | "packed"            // طرود: تم التعبئة في مكتب البرق
  | "in_transit"        // طرود: بدء الشحن | ديانات: تحركت
  | "approaching"       // ديانات: اقترب السائق
  | "arriving"          // طرود: تم الاستلام في المكتب | ديانات: وصل السائق
  | "loaded"            // ديانات: تم التحميل
  | "on_the_way"        // ديانات: في الطريق
  | "destination_reached" // ديانات: تم الوصول للوجهة
  | "delivered"
  | "cancelled";

export type ShipmentType = "transport" | "parcel";
export type VehicleType = "trailer" | "large_truck" | "medium_truck" | "pickup";
export type ParcelSize = "documents" | "small_carton" | "medium_carton" | "large_carton" | "goods";
export type PickupLocation = "hada_office" | "manual";
export type CargoType = "furniture" | "commercial" | "building_materials" | "other";
export type VehicleBodyType = "open" | "closed";
export type PaymentMethod =
  | "jawali"
  | "flooss"
  | "mobile_money"
  | "m_floos"
  | "one_cash"
  | "cash_app"
  | "banki_lite";

export const PARCEL_SIZE_LABELS: Record<ParcelSize, string> = {
  documents: "وثائق / رسائل",
  small_carton: "كرتون صغير",
  medium_carton: "كرتون متوسط",
  large_carton: "كرتون كبير",
  goods: "بضائع",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  jawali: "جوالي",
  flooss: "فلوسك",
  mobile_money: "موبايل موني",
  m_floos: "جيب",
  one_cash: "ون كاش",
  cash_app: "كاش",
  banki_lite: "بنكي لايت",
};

export const CARGO_TYPE_LABELS: Record<CargoType, string> = {
  furniture: "أثاث منزلي",
  commercial: "بضاعة تجارية",
  building_materials: "مواد بناء",
  other: "أخرى / متنوعة",
};

export interface TimelineEvent {
  status: string;
  label: string;
  time: string;
  completed: boolean;
  current: boolean;
}

export interface PriceQuote {
  amount: number;
  estimatedDays: number;
  note: string;
  quotedAt: string;
}

export interface Shipment {
  id: string;
  trackingCode: string;
  type: ShipmentType;
  from: string;
  to: string;
  status: ShipmentStatus;
  createdAt: string;
  customerId: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  vehicleType?: VehicleType;
  cargoDescription?: string;
  weight?: number;
  price?: number;
  commission?: number;
  netAmount?: number;
  priceQuote?: PriceQuote;
  paymentMethod?: PaymentMethod;
  isVerifiedDriver?: boolean;
  timeline: TimelineEvent[];
  bids?: DriverBid[];
  parcelSize?: ParcelSize;
  pickupLocation?: PickupLocation;
  pickupAddress?: string;
  recipientName?: string;
  recipientPhone?: string;
  cargoType?: CargoType;
  vehicleBodyType?: VehicleBodyType;
}

export interface DriverBid {
  id: string;
  driverId: string;
  driverName: string;
  region: string;
  vehicleType: VehicleType;
  price: number;
  estimatedHours: number;
  rating: number;
  tripsCount: number;
  verified: boolean;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderType: "customer" | "driver";
  text?: string;
  imageUri?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  orderId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  type: "customer" | "driver" | "agent" | "employee";
  name: string;
  phone: string;
  email: string;
  governorate: string;
  vehicleType?: VehicleType;
  licensePlate?: string;
  vehicleBodyType?: VehicleBodyType;
  rating: number;
  tripsCount: number;
  verified: boolean;
  createdAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  trailer: "قاطرة",
  large_truck: "شاحنة كبيرة",
  medium_truck: "شاحنة متوسطة",
  pickup: "ديانة",
};

export const STATUS_NOTIFICATION_LABELS: Partial<Record<ShipmentStatus, string>> = {
  driver_accepted: "الوكيل قبل طلبك ✓",
  price_pending: "💰 وصلتك تسعيرة جديدة",
  payment_pending: "💳 في انتظار إتمام الدفع",
  confirmed: "🎉 تم تأكيد شحنتك وإتمام الدفع",
  packed: "📦 تم تعبئة طردك وجاهز للشحن",
  in_transit: "🚛 بشرى سارة! شحنتك قيد الشحن الآن",
  approaching: "⚡ السائق اقترب منك",
  arriving: "🎯 السائق وصل لموقع التحميل",
  loaded: "📦 تم التحميل — الديانة في الطريق",
  on_the_way: "🚛 الديانة في الطريق إليك",
  destination_reached: "📍 بشرى سارة! الديانة وصلت للوجهة",
  delivered: "✅ تم تسليم شحنتك بنجاح",
};

const buildTimeline = (
  type: ShipmentType,
  status: ShipmentStatus
): TimelineEvent[] => {
  const steps =
    type === "transport"
      ? [
          { s: "pending_driver",       label: "تم استلام الطلب" },
          { s: "driver_accepted",      label: "قبل الوكيل الطلب" },
          { s: "price_pending",        label: "تم إرسال التسعيرة" },
          { s: "payment_pending",      label: "في انتظار الدفع" },
          { s: "confirmed",            label: "تم تأكيد الحجز" },
          { s: "in_transit",           label: "تحركت الديانة" },
          { s: "approaching",          label: "السائق اقترب" },
          { s: "arriving",             label: "وصل السائق للتحميل" },
          { s: "loaded",               label: "تم التحميل" },
          { s: "on_the_way",           label: "في الطريق للوجهة" },
          { s: "destination_reached",  label: "وصلت للوجهة" },
          { s: "delivered",            label: "تم التسليم" },
        ]
      : [
          { s: "pending_driver",  label: "تم تسجيل الطرد" },
          { s: "driver_accepted", label: "قبل مكتب البرق الطرد" },
          { s: "price_pending",   label: "تم إرسال التسعيرة" },
          { s: "payment_pending", label: "في انتظار الدفع" },
          { s: "confirmed",       label: "تم تأكيد الطلب" },
          { s: "packed",          label: "تم التعبئة في المكتب" },
          { s: "in_transit",      label: "بدأ الشحن" },
          { s: "arriving",        label: "تم الاستلام في مكتب الوكيل" },
          { s: "delivered",       label: "تم التسليم للمستلم" },
        ];

  const order = steps.map((s) => s.s);
  const currentIdx = order.indexOf(status);

  return steps.map((step, idx) => ({
    status: step.s,
    label: step.label,
    time: idx <= currentIdx ? "منذ ساعة" : "",
    completed: idx < currentIdx,
    current: idx === currentIdx,
  }));
};

// ─── Demo seed data ───────────────────────────────────────────────────────────

const DEMO_DRIVER: AuthUser = {
  id: "driver-demo-1",
  type: "driver",
  name: "محمد حسين الحمدي",
  phone: "777654321",
  email: "driver@albarq.ye",
  governorate: "أمانة العاصمة",
  vehicleType: "pickup",
  vehicleBodyType: "open",
  licensePlate: "أ ب 1234",
  rating: 4.8,
  tripsCount: 142,
  verified: true,
  createdAt: "2024-01-01",
};

const DEMO_CUSTOMER: AuthUser = {
  id: "customer-demo-1",
  type: "customer",
  name: "أحمد علي الشرجبي",
  phone: "777123456",
  email: "ahmed@albarq.ye",
  governorate: "أمانة العاصمة",
  rating: 5,
  tripsCount: 3,
  verified: true,
  createdAt: "2024-01-01",
};

// كلمات مرور الحسابات التجريبية
const DEMO_PASSWORDS: Record<string, string> = {
  "777123456": "123456",
  "777654321": "123456",
};

const SEED_SHIPMENTS: Shipment[] = [
  {
    id: "s1",
    trackingCode: "BR-2024-00123",
    type: "parcel",
    from: "أمانة العاصمة",
    to: "عدن",
    status: "in_transit",
    createdAt: "2024-01-15",
    customerId: "customer-demo-1",
    driverId: "driver-demo-1",
    driverName: "محمد حسين الحمدي",
    driverPhone: "777654321",
    parcelSize: "small_carton",
    pickupLocation: "hada_office",
    recipientName: "عبدالله أحمد",
    recipientPhone: "777999111",
    cargoDescription: "ملابس وأغراض شخصية",
    weight: 4,
    price: 3500,
    commission: 200,
    netAmount: 3300,
    isVerifiedDriver: true,
    paymentMethod: "jawali",
    priceQuote: {
      amount: 3500,
      estimatedDays: 2,
      note: "يومان عمل من صنعاء إلى عدن",
      quotedAt: "2024-01-15",
    },
    timeline: buildTimeline("parcel", "in_transit"),
  },
  {
    id: "s2",
    trackingCode: "BR-2024-00098",
    type: "transport",
    from: "أمانة العاصمة",
    to: "حضرموت",
    status: "pending_driver",
    createdAt: "2024-01-16",
    customerId: "customer-demo-1",
    vehicleType: "pickup",
    vehicleBodyType: "open",
    cargoType: "building_materials",
    cargoDescription: "حديد ومواد بناء",
    weight: 1200,
    bids: [
      {
        id: "bid-1",
        driverId: "d1",
        driverName: "سالم القحطاني",
        region: "أمانة العاصمة",
        vehicleType: "pickup",
        price: 45000,
        estimatedHours: 18,
        rating: 4.9,
        tripsCount: 210,
        verified: true,
      },
      {
        id: "bid-2",
        driverId: "d2",
        driverName: "عبدالله الزبيدي",
        region: "أمانة العاصمة",
        vehicleType: "large_truck",
        price: 40000,
        estimatedHours: 20,
        rating: 4.6,
        tripsCount: 88,
        verified: true,
      },
      {
        id: "bid-3",
        driverId: "d3",
        driverName: "فيصل المقطري",
        region: "أمانة العاصمة",
        vehicleType: "medium_truck",
        price: 48000,
        estimatedHours: 16,
        rating: 5.0,
        tripsCount: 315,
        verified: true,
      },
    ],
    timeline: buildTimeline("transport", "pending_driver"),
  },
  {
    id: "s3",
    trackingCode: "BR-2024-00071",
    type: "parcel",
    from: "تعز",
    to: "الحديدة",
    status: "delivered",
    createdAt: "2024-01-10",
    customerId: "customer-demo-1",
    driverId: "driver-demo-1",
    driverName: "محمد حسين الحمدي",
    driverPhone: "777654321",
    parcelSize: "documents",
    pickupLocation: "hada_office",
    recipientName: "خالد محمد",
    recipientPhone: "773123456",
    cargoDescription: "وثائق ومستندات",
    weight: 1,
    price: 1800,
    commission: 150,
    netAmount: 1650,
    paymentMethod: "flooss",
    isVerifiedDriver: true,
    timeline: buildTimeline("parcel", "delivered").map((e) => ({
      ...e,
      completed: true,
      current: false,
      time: "منذ يومين",
    })),
  },
  {
    id: "s4",
    trackingCode: "BR-2024-00156",
    type: "parcel",
    from: "أمانة العاصمة",
    to: "إب",
    status: "price_pending",
    createdAt: "2024-01-17",
    customerId: "customer-demo-1",
    driverId: "driver-demo-1",
    driverName: "محمد حسين الحمدي",
    parcelSize: "medium_carton",
    pickupLocation: "hada_office",
    recipientName: "يوسف عبدالرحمن",
    recipientPhone: "775123456",
    cargoDescription: "أجهزة إلكترونية",
    weight: 8,
    priceQuote: {
      amount: 4500,
      estimatedDays: 1,
      note: "شحن سريع ليوم واحد",
      quotedAt: "2024-01-17",
    },
    isVerifiedDriver: true,
    timeline: buildTimeline("parcel", "price_pending"),
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextType {
  currentUser: AuthUser | null;
  allUsers: AuthUser[];
  login: (phone: string, password: string) => Promise<AuthUser | null>;
  register: (user: Omit<AuthUser, "id" | "rating" | "tripsCount" | "verified" | "createdAt">, password: string) => Promise<AuthUser>;
  logout: () => void;
  updateCurrentUser: (data: Partial<AuthUser>) => void;

  shipments: Shipment[];
  addShipment: (shipment: Shipment) => void;
  driverAcceptOrder: (shipmentId: string) => void;
  driverSetPrice: (shipmentId: string, quote: PriceQuote) => void;
  customerAcceptPrice: (shipmentId: string) => void;
  customerPayment: (shipmentId: string, method: PaymentMethod) => void;
  customerRejectPrice: (shipmentId: string) => void;
  cancelShipment: (shipmentId: string) => void;
  driverUpdateStatus: (shipmentId: string, newStatus: ShipmentStatus) => void;
  acceptBid: (shipmentId: string, bidId: string) => void;

  chatMessages: Record<string, ChatMessage[]>;
  sendMessage: (msg: Omit<ChatMessage, "id" | "timestamp">) => void;

  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  unreadCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

const COMMISSION_RATE = 0.065; // 6.5% عمولة التطبيق

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [allUsers, setAllUsers] = useState<AuthUser[]>([DEMO_CUSTOMER, DEMO_DRIVER]);
  const [userPasswords, setUserPasswords] = useState<Record<string, string>>(DEMO_PASSWORDS);
  const [shipments, setShipments] = useState<Shipment[]>(SEED_SHIPMENTS);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [userStr, usersStr, passwordsStr, shipmentsStr, chatsStr, notifsStr] =
          await Promise.all([
            AsyncStorage.getItem("albarq_current_user"),
            AsyncStorage.getItem("albarq_all_users"),
            AsyncStorage.getItem("albarq_user_passwords"),
            AsyncStorage.getItem("albarq_shipments"),
            AsyncStorage.getItem("albarq_chats"),
            AsyncStorage.getItem("albarq_notifications"),
          ]);
        // استعادة الجلسة السابقة تلقائياً عند فتح التطبيق
        if (userStr) {
          try { setCurrentUser(JSON.parse(userStr)); } catch {}
        }
        if (usersStr) {
          try { setAllUsers(JSON.parse(usersStr)); } catch {}
        }
        if (passwordsStr) {
          try {
            setUserPasswords(prev => ({ ...DEMO_PASSWORDS, ...JSON.parse(passwordsStr) }));
          } catch {}
        }
        if (shipmentsStr) {
          try { setShipments(JSON.parse(shipmentsStr)); } catch {}
        }
        if (chatsStr) {
          try { setChatMessages(JSON.parse(chatsStr)); } catch {}
        }
        if (notifsStr) {
          try { setNotifications(JSON.parse(notifsStr)); } catch {}
        }
      } catch {
        // فشل التحميل من التخزين — نبدأ بالبيانات الافتراضية
      }
    };
    load();
  }, []);

  const addNotification = useCallback(
    (notif: Omit<Notification, "id" | "read" | "createdAt">) => {
      setNotifications((prev) => {
        const n: Notification = {
          ...notif,
          id: "n" + Date.now(),
          read: false,
          createdAt: new Date().toISOString(),
        };
        const updated = [n, ...prev];
        AsyncStorage.setItem("albarq_notifications", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
    },
    []
  );

  const login = useCallback(
    async (phone: string, password: string): Promise<AuthUser | null> => {
      const u = allUsers.find((u) => u.phone === phone);
      if (!u) return null;
      // التحقق من كلمة المرور
      const storedPassword = userPasswords[phone];
      if (storedPassword && storedPassword !== password) return null;
      setCurrentUser(u);
      await AsyncStorage.setItem("albarq_current_user", JSON.stringify(u)).catch(() => {});
      return u;
    },
    [allUsers, userPasswords]
  );

  const register = useCallback(
    async (
      userData: Omit<AuthUser, "id" | "rating" | "tripsCount" | "verified" | "createdAt">,
      password: string
    ): Promise<AuthUser> => {
      const newUser: AuthUser = {
        ...userData,
        id: "user-" + Date.now(),
        rating: 5,
        tripsCount: 0,
        verified: false,
        createdAt: new Date().toISOString().split("T")[0],
      };
      const updatedUsers = [...allUsers, newUser];
      const updatedPasswords = { ...userPasswords, [userData.phone]: password };
      setAllUsers(updatedUsers);
      setUserPasswords(updatedPasswords);
      setCurrentUser(newUser);
      await Promise.all([
        AsyncStorage.setItem("albarq_all_users", JSON.stringify(updatedUsers)).catch(() => {}),
        AsyncStorage.setItem("albarq_current_user", JSON.stringify(newUser)).catch(() => {}),
        AsyncStorage.setItem("albarq_user_passwords", JSON.stringify(updatedPasswords)).catch(() => {}),
      ]);
      return newUser;
    },
    [allUsers, userPasswords]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    AsyncStorage.removeItem("albarq_current_user").catch(() => {});
  }, []);

  const updateCurrentUser = useCallback((data: Partial<AuthUser>) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const safeData = { ...data };
      delete safeData.name;
      const updated = { ...prev, ...safeData };
      setAllUsers((users) => {
        const u = users.map((u) => (u.id === prev.id ? updated : u));
        AsyncStorage.setItem("albarq_all_users", JSON.stringify(u)).catch(() => {});
        return u;
      });
      AsyncStorage.setItem("albarq_current_user", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addShipment = useCallback((shipment: Shipment) => {
    setShipments((prev) => {
      const updated = [shipment, ...prev];
      AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const driverAcceptOrder = useCallback(
    (shipmentId: string) => {
      if (!currentUser) return;
      setShipments((prev) => {
        const updated = prev.map((s) => {
          if (s.id !== shipmentId) return s;
          return {
            ...s,
            status: "driver_accepted" as ShipmentStatus,
            driverId: currentUser.id,
            driverName: currentUser.name,
            driverPhone: currentUser.phone,
            isVerifiedDriver: currentUser.verified,
            timeline: buildTimeline(s.type, "driver_accepted"),
          };
        });
        AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
      addNotification({
        orderId: shipmentId,
        title: "الوكيل قبل طلبك ✓",
        body: "وكيل مُوثَّق قبل طلبك وسيُرسل لك التسعيرة قريباً",
      });
    },
    [currentUser, addNotification]
  );

  const driverSetPrice = useCallback(
    (shipmentId: string, quote: PriceQuote) => {
      setShipments((prev) => {
        const updated = prev.map((s) => {
          if (s.id !== shipmentId) return s;
          return {
            ...s,
            status: "price_pending" as ShipmentStatus,
            priceQuote: quote,
            timeline: buildTimeline(s.type, "price_pending"),
          };
        });
        AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
      const s = shipments.find((s) => s.id === shipmentId);
      addNotification({
        orderId: shipmentId,
        title: "💰 وصلتك تسعيرة جديدة",
        body: `تسعيرة الشحنة ${s?.trackingCode}: ${quote.amount.toLocaleString()} ر.ي`,
      });
    },
    [shipments, addNotification]
  );

  // العميل يقبل السعر → ينتقل لشاشة الدفع
  const customerAcceptPrice = useCallback((shipmentId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== shipmentId) return s;
        return {
          ...s,
          status: "payment_pending" as ShipmentStatus,
          timeline: buildTimeline(s.type, "payment_pending"),
        };
      });
      AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  // العميل يكمل الدفع → يصبح مؤكداً
  const customerPayment = useCallback((shipmentId: string, method: PaymentMethod) => {
    setShipments((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== shipmentId) return s;
        const price = s.priceQuote?.amount ?? s.price ?? 0;
        const commission = Math.round(price * COMMISSION_RATE);
        const netAmount = price - commission;
        return {
          ...s,
          status: "confirmed" as ShipmentStatus,
          price,
          commission,
          netAmount,
          paymentMethod: method,
          timeline: buildTimeline(s.type, "confirmed"),
        };
      });
      AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
    const s = shipments.find((s) => s.id === shipmentId);
    addNotification({
      orderId: shipmentId,
      title: "🎉 تم الدفع وتأكيد شحنتك",
      body: `شحنتك ${s?.trackingCode} مؤكدة. يمكنك الآن التواصل مع الوكيل`,
    });
  }, [shipments, addNotification]);

  const customerRejectPrice = useCallback((shipmentId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== shipmentId) return s;
        return {
          ...s,
          status: "pending_driver" as ShipmentStatus,
          driverId: undefined,
          driverName: undefined,
          driverPhone: undefined,
          priceQuote: undefined,
          timeline: buildTimeline(s.type, "pending_driver"),
        };
      });
      AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const cancelShipment = useCallback((shipmentId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) =>
        s.id === shipmentId ? { ...s, status: "cancelled" as ShipmentStatus } : s
      );
      AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const acceptBid = useCallback(
    (shipmentId: string, bidId: string) => {
      setShipments((prev) => {
        const updated = prev.map((s) => {
          if (s.id !== shipmentId) return s;
          const bid = s.bids?.find((b) => b.id === bidId);
          if (!bid) return s;
          return {
            ...s,
            status: "payment_pending" as ShipmentStatus,
            driverId: bid.driverId,
            driverName: bid.driverName,
            isVerifiedDriver: bid.verified,
            priceQuote: {
              amount: bid.price,
              estimatedDays: Math.ceil(bid.estimatedHours / 24),
              note: `${bid.estimatedHours} ساعة متوقعة`,
              quotedAt: new Date().toISOString(),
            },
            timeline: buildTimeline(s.type, "payment_pending"),
          };
        });
        AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
    },
    []
  );

  const driverUpdateStatus = useCallback(
    (shipmentId: string, newStatus: ShipmentStatus) => {
      setShipments((prev) => {
        const updated = prev.map((s) => {
          if (s.id !== shipmentId) return s;
          const newTimeline = buildTimeline(s.type, newStatus);
          return { ...s, status: newStatus, timeline: newTimeline };
        });
        AsyncStorage.setItem("albarq_shipments", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
      const s = shipments.find((s) => s.id === shipmentId);
      const notifTitle = STATUS_NOTIFICATION_LABELS[newStatus];
      if (notifTitle && s) {
        addNotification({
          orderId: shipmentId,
          title: notifTitle,
          body: `شحنتك ${s.trackingCode} تم تحديثها`,
        });
      }
    },
    [shipments, addNotification]
  );

  const sendMessage = useCallback(
    (msg: Omit<ChatMessage, "id" | "timestamp">) => {
      setChatMessages((prev) => {
        const msgs = prev[msg.orderId] ?? [];
        const newMsg: ChatMessage = {
          ...msg,
          id: "m" + Date.now(),
          timestamp: new Date().toISOString(),
        };
        const updated = { ...prev, [msg.orderId]: [...msgs, newMsg] };
        AsyncStorage.setItem("albarq_chats", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      AsyncStorage.setItem("albarq_notifications", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        login,
        register,
        logout,
        updateCurrentUser,
        shipments,
        addShipment,
        driverAcceptOrder,
        driverSetPrice,
        customerAcceptPrice,
        customerPayment,
        customerRejectPrice,
        cancelShipment,
        driverUpdateStatus,
        acceptBid,
        chatMessages,
        sendMessage,
        notifications,
        markNotificationRead,
        unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
