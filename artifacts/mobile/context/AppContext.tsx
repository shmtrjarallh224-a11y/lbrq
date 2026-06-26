import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ShipmentStatus =
  | "pending"
  | "bidding"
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

export interface DriverBid {
  id: string;
  driverName: string;
  vehicleType: VehicleType;
  rating: number;
  tripsCount: number;
  price: number;
  estimatedHours: number;
  verified: boolean;
  phone: string;
  region: string;
}

export interface Shipment {
  id: string;
  trackingCode: string;
  type: ShipmentType;
  from: string;
  to: string;
  status: ShipmentStatus;
  createdAt: string;
  vehicleType?: VehicleType;
  cargoDescription?: string;
  weight?: number;
  price?: number;
  driverName?: string;
  driverPhone?: string;
  isVerifiedDriver?: boolean;
  timeline: TimelineEvent[];
  bids?: DriverBid[];
}

export interface UserProfile {
  name: string;
  phone: string;
  governorate: string;
  totalOrders: number;
  completedOrders: number;
}

interface AppContextType {
  user: UserProfile;
  shipments: Shipment[];
  updateUser: (data: Partial<UserProfile>) => void;
  addShipment: (shipment: Shipment) => void;
  acceptBid: (shipmentId: string, bidId: string) => void;
  cancelShipment: (shipmentId: string) => void;
}

const DEFAULT_USER: UserProfile = {
  name: "أحمد علي الشرجبي",
  phone: "777123456",
  governorate: "أمانة العاصمة",
  totalOrders: 3,
  completedOrders: 1,
};

const buildTransportTimeline = (status: ShipmentStatus): TimelineEvent[] => {
  const steps = [
    { status: "pending", label: "تم استلام الطلب" },
    { status: "bidding", label: "عروض السائقين" },
    { status: "confirmed", label: "تم تأكيد السائق" },
    { status: "in_transit", label: "قيد الشحن" },
    { status: "arriving", label: "قيد الوصول" },
    { status: "delivered", label: "تم التسليم" },
  ];
  const order = [
    "pending",
    "bidding",
    "confirmed",
    "in_transit",
    "arriving",
    "delivered",
  ];
  const currentIdx = order.indexOf(status);
  return steps.map((step, idx) => ({
    status: step.status,
    label: step.label,
    time: idx <= currentIdx ? "منذ ساعتين" : "",
    completed: idx < currentIdx,
    current: idx === currentIdx,
  }));
};

const buildParcelTimeline = (status: ShipmentStatus): TimelineEvent[] => {
  const steps = [
    { status: "pending", label: "تم تسجيل الطرد" },
    { status: "confirmed", label: "تم الفحص والتغليف الأمني" },
    { status: "in_transit", label: "قيد الشحن" },
    { status: "arriving", label: "وصل لمنطقتك" },
    { status: "delivered", label: "تم التسليم" },
  ];
  const order = [
    "pending",
    "confirmed",
    "in_transit",
    "arriving",
    "delivered",
  ];
  const currentIdx = order.indexOf(status);
  return steps.map((step, idx) => ({
    status: step.status,
    label: step.label,
    time: idx <= currentIdx ? "منذ ساعة" : "",
    completed: idx < currentIdx,
    current: idx === currentIdx,
  }));
};

const SAMPLE_BIDS: DriverBid[] = [
  {
    id: "b1",
    driverName: "محمد حسين الحمدي",
    vehicleType: "trailer",
    rating: 4.8,
    tripsCount: 142,
    price: 85000,
    estimatedHours: 18,
    verified: true,
    phone: "777654321",
    region: "صنعاء",
  },
  {
    id: "b2",
    driverName: "عبدالله سالم العمري",
    vehicleType: "trailer",
    rating: 4.6,
    tripsCount: 89,
    price: 78000,
    estimatedHours: 20,
    verified: true,
    phone: "733987654",
    region: "صنعاء",
  },
  {
    id: "b3",
    driverName: "خالد فارع الزيدي",
    vehicleType: "large_truck",
    rating: 4.9,
    tripsCount: 201,
    price: 72000,
    estimatedHours: 22,
    verified: true,
    phone: "711456789",
    region: "أمانة العاصمة",
  },
];

const SAMPLE_SHIPMENTS: Shipment[] = [
  {
    id: "s1",
    trackingCode: "WS-2024-00123",
    type: "parcel",
    from: "أمانة العاصمة",
    to: "عدن",
    status: "in_transit",
    createdAt: "2024-01-15",
    weight: 12,
    cargoDescription: "ملابس وأغراض شخصية",
    price: 3500,
    driverName: "واصِل - خط عدن اليومي",
    isVerifiedDriver: true,
    timeline: buildParcelTimeline("in_transit"),
  },
  {
    id: "s2",
    trackingCode: "WS-2024-00098",
    type: "transport",
    from: "أمانة العاصمة",
    to: "حضرموت",
    status: "bidding",
    createdAt: "2024-01-16",
    vehicleType: "trailer",
    cargoDescription: "حديد ومواد بناء",
    bids: SAMPLE_BIDS,
    timeline: buildTransportTimeline("bidding"),
  },
  {
    id: "s3",
    trackingCode: "WS-2024-00071",
    type: "parcel",
    from: "تعز",
    to: "الحديدة",
    status: "delivered",
    createdAt: "2024-01-10",
    weight: 5,
    cargoDescription: "وثائق ومستندات",
    price: 1800,
    isVerifiedDriver: true,
    timeline: buildParcelTimeline("delivered").map((e) => ({
      ...e,
      completed: true,
      current: false,
      time: "منذ يومين",
    })),
  },
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [shipments, setShipments] = useState<Shipment[]>(SAMPLE_SHIPMENTS);

  useEffect(() => {
    AsyncStorage.getItem("wasil_user").then((data) => {
      if (data) setUser(JSON.parse(data));
    });
    AsyncStorage.getItem("wasil_shipments").then((data) => {
      if (data) setShipments(JSON.parse(data));
    });
  }, []);

  const updateUser = useCallback((data: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...data };
      AsyncStorage.setItem("wasil_user", JSON.stringify(updated));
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

  const acceptBid = useCallback((shipmentId: string, bidId: string) => {
    setShipments((prev) => {
      const updated = prev.map((s) => {
        if (s.id !== shipmentId) return s;
        const bid = s.bids?.find((b) => b.id === bidId);
        if (!bid) return s;
        return {
          ...s,
          status: "confirmed" as ShipmentStatus,
          driverName: bid.driverName,
          driverPhone: bid.phone,
          price: bid.price,
          isVerifiedDriver: bid.verified,
          timeline: buildTransportTimeline("confirmed"),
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

  return (
    <AppContext.Provider
      value={{ user, shipments, updateUser, addShipment, acceptBid, cancelShipment }}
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
