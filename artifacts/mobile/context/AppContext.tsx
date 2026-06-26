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
  | "confirmed"
  | "in_transit"
  | "arriving"
  | "delivered"
  | "cancelled";

export type ShipmentType = "transport" | "parcel";
export type VehicleType = "trailer" | "large_truck" | "medium_truck" | "pickup";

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
  priceQuote?: PriceQuote;
  isVerifiedDriver?: boolean;
  timeline: TimelineEvent[];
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
  type: "customer" | "driver";
  name: string;
  phone: string;
  email: string;
  governorate: string;
  vehicleType?: VehicleType;
  licensePlate?: string;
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

const buildTimeline = (
  type: ShipmentType,
  status: ShipmentStatus
): TimelineEvent[] => {
  const steps =
    type === "transport"
      ? [
          { s: "pending_driver", label: "تم استلام الطلب" },
          { s: "driver_accepted", label: "قبل الوكيل الطلب" },
          { s: "price_pending", label: "تم إرسال التسعيرة" },
          { s: "confirmed", label: "تم تأكيد الشحنة" },
          { s: "in_transit", label: "قيد الشحن" },
          { s: "arriving", label: "قيد الوصول" },
          { s: "delivered", label: "تم التسليم" },
        ]
      : [
          { s: "pending_driver", label: "تم تسجيل الطرد" },
          { s: "driver_accepted", label: "قبل الوكيل الطرد" },
          { s: "price_pending", label: "تم إرسال التسعيرة" },
          { s: "confirmed", label: "تم الفحص والتغليف الأمني" },
          { s: "in_transit", label: "قيد الشحن" },
          { s: "arriving", label: "وصل لمنطقتك" },
          { s: "delivered", label: "تم التسليم" },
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
  email: "driver@wasil.ye",
  governorate: "أمانة العاصمة",
  vehicleType: "trailer",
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
  email: "ahmed@wasil.ye",
  governorate: "أمانة العاصمة",
  rating: 5,
  tripsCount: 3,
  verified: true,
  createdAt: "2024-01-01",
};

const SEED_SHIPMENTS: Shipment[] = [
  {
    id: "s1",
    trackingCode: "WS-2024-00123",
    type: "parcel",
    from: "أمانة العاصمة",
    to: "عدن",
    status: "in_transit",
    createdAt: "2024-01-15",
    customerId: "customer-demo-1",
    driverId: "driver-demo-1",
    driverName: "محمد حسين الحمدي",
    driverPhone: "777654321",
    weight: 12,
    cargoDescription: "ملابس وأغراض شخصية",
    price: 3500,
    isVerifiedDriver: true,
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
    trackingCode: "WS-2024-00098",
    type: "transport",
    from: "أمانة العاصمة",
    to: "حضرموت",
    status: "pending_driver",
    createdAt: "2024-01-16",
    customerId: "customer-demo-1",
    vehicleType: "trailer",
    cargoDescription: "حديد ومواد بناء",
    timeline: buildTimeline("transport", "pending_driver"),
  },
  {
    id: "s3",
    trackingCode: "WS-2024-00071",
    type: "parcel",
    from: "تعز",
    to: "الحديدة",
    status: "delivered",
    createdAt: "2024-01-10",
    customerId: "customer-demo-1",
    weight: 5,
    cargoDescription: "وثائق ومستندات",
    price: 1800,
    isVerifiedDriver: true,
    timeline: buildTimeline("parcel", "delivered").map((e) => ({
      ...e,
      completed: true,
      current: false,
      time: "منذ يومين",
    })),
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextType {
  // Auth
  currentUser: AuthUser | null;
  allUsers: AuthUser[];
  login: (phone: string, password: string) => Promise<AuthUser | null>;
  register: (user: Omit<AuthUser, "id" | "rating" | "tripsCount" | "verified" | "createdAt">, password: string) => Promise<AuthUser>;
  logout: () => void;
  updateCurrentUser: (data: Partial<AuthUser>) => void;

  // Orders
  shipments: Shipment[];
  addShipment: (shipment: Shipment) => void;
  driverAcceptOrder: (shipmentId: string) => void;
  driverSetPrice: (shipmentId: string, quote: PriceQuote) => void;
  customerAcceptPrice: (shipmentId: string) => void;
  customerRejectPrice: (shipmentId: string) => void;
  cancelShipment: (shipmentId: string) => void;

  // Chat
  chatMessages: Record<string, ChatMessage[]>;
  sendMessage: (msg: Omit<ChatMessage, "id" | "timestamp">) => void;

  // Notifications
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  unreadCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [allUsers, setAllUsers] = useState<AuthUser[]>([
    DEMO_CUSTOMER,
    DEMO_DRIVER,
  ]);
  const [shipments, setShipments] = useState<Shipment[]>(SEED_SHIPMENTS);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const load = async () => {
      const [userStr, usersStr, shipmentsStr, chatsStr, notifsStr] =
        await Promise.all([
          AsyncStorage.getItem("wasil_current_user"),
          AsyncStorage.getItem("wasil_all_users"),
          AsyncStorage.getItem("wasil_shipments"),
          AsyncStorage.getItem("wasil_chats"),
          AsyncStorage.getItem("wasil_notifications"),
        ]);
      if (userStr) setCurrentUser(JSON.parse(userStr));
      if (usersStr) setAllUsers(JSON.parse(usersStr));
      if (shipmentsStr) setShipments(JSON.parse(shipmentsStr));
      if (chatsStr) setChatMessages(JSON.parse(chatsStr));
      if (notifsStr) setNotifications(JSON.parse(notifsStr));
    };
    load();
  }, []);

  const saveShipments = (updated: Shipment[]) => {
    AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
    setShipments(updated);
  };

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
        AsyncStorage.setItem("wasil_notifications", JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const login = useCallback(
    async (phone: string, _password: string): Promise<AuthUser | null> => {
      const u = allUsers.find((u) => u.phone === phone);
      if (!u) return null;
      setCurrentUser(u);
      await AsyncStorage.setItem("wasil_current_user", JSON.stringify(u));
      return u;
    },
    [allUsers]
  );

  const register = useCallback(
    async (
      userData: Omit<AuthUser, "id" | "rating" | "tripsCount" | "verified" | "createdAt">,
      _password: string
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
      setAllUsers(updatedUsers);
      setCurrentUser(newUser);
      await Promise.all([
        AsyncStorage.setItem("wasil_all_users", JSON.stringify(updatedUsers)),
        AsyncStorage.setItem("wasil_current_user", JSON.stringify(newUser)),
      ]);
      return newUser;
    },
    [allUsers]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    AsyncStorage.removeItem("wasil_current_user");
  }, []);

  const updateCurrentUser = useCallback((data: Partial<AuthUser>) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      setAllUsers((users) => {
        const u = users.map((u) => (u.id === prev.id ? updated : u));
        AsyncStorage.setItem("wasil_all_users", JSON.stringify(u));
        return u;
      });
      AsyncStorage.setItem("wasil_current_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addShipment = useCallback((shipment: Shipment) => {
    setShipments((prev) => {
      const updated = [shipment, ...prev];
      AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const driverAcceptOrder = useCallback(
    (shipmentId: string) => {
      if (!currentUser) return;
      setShipments((prev) => {
        const updated = prev.map((s) => {
          if (s.id !== shipmentId) return s;
          const u = {
            ...s,
            status: "driver_accepted" as ShipmentStatus,
            driverId: currentUser.id,
            driverName: currentUser.name,
            driverPhone: currentUser.phone,
            isVerifiedDriver: currentUser.verified,
            timeline: buildTimeline(s.type, "driver_accepted"),
          };
          return u;
        });
        AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
        return updated;
      });
      addNotification({
        orderId: shipmentId,
        title: "الوكيل قبل طلبك ✓",
        body: `وكيل مُوثَّق قبل طلبك وسيُرسل لك التسعيرة قريباً`,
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
        AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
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

  const customerAcceptPrice = useCallback((shipmentId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== shipmentId) return s;
        return {
          ...s,
          status: "confirmed" as ShipmentStatus,
          price: s.priceQuote?.amount,
          timeline: buildTimeline(s.type, "confirmed"),
        };
      });
      AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
      return updated;
    });
  }, []);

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
      AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const cancelShipment = useCallback((shipmentId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) =>
        s.id === shipmentId ? { ...s, status: "cancelled" as ShipmentStatus } : s
      );
      AsyncStorage.setItem("wasil_shipments", JSON.stringify(updated));
      return updated;
    });
  }, []);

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
        AsyncStorage.setItem("wasil_chats", JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      AsyncStorage.setItem("wasil_notifications", JSON.stringify(updated));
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
        customerRejectPrice,
        cancelShipment,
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
