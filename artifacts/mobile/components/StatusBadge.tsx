import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ShipmentStatus } from "@/context/AppContext";

interface StatusBadgeProps {
  status: ShipmentStatus;
  small?: boolean;
}

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; bg: string; text: string }> = {
  pending_driver:       { label: "بانتظار وكيل",           bg: "#FEF3C7", text: "#92400E" },
  driver_accepted:      { label: "قبل الوكيل ✓",           bg: "#EDE9FE", text: "#5B21B6" },
  price_pending:        { label: "💰 تسعيرة بانتظارك",     bg: "#FEF9C3", text: "#713F12" },
  payment_pending:      { label: "💳 في انتظار الدفع",     bg: "#ECFDF5", text: "#065F46" },
  confirmed:            { label: "تم التأكيد ✓",           bg: "#D1FAE5", text: "#065F46" },
  packed:               { label: "تم التعبئة 📦",           bg: "#DBEAFE", text: "#1E40AF" },
  in_transit:           { label: "قيد الشحن 🚛",           bg: "#DBEAFE", text: "#1E40AF" },
  approaching:          { label: "السائق اقترب ⚡",         bg: "#FDE68A", text: "#92400E" },
  arriving:             { label: "وصل للتحميل 🎯",          bg: "#F3E8FF", text: "#6B21A8" },
  loaded:               { label: "تم التحميل 📦",           bg: "#FEF3C7", text: "#92400E" },
  on_the_way:           { label: "في الطريق 🚛",            bg: "#DBEAFE", text: "#1D4ED8" },
  destination_reached:  { label: "وصل للوجهة 📍",           bg: "#D1FAE5", text: "#047857" },
  delivered:            { label: "تم التسليم ✅",           bg: "#D1FAE5", text: "#065F46" },
  cancelled:            { label: "ملغى ✗",                  bg: "#FEE2E2", text: "#991B1B" },
};

export function StatusBadge({ status, small }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending_driver;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        small && styles.small,
      ]}
    >
      <Text style={[styles.label, { color: config.text }, small && styles.smallText]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 13,
    fontFamily: "Cairo_600SemiBold",
    textAlign: "right",
  },
  small: { paddingHorizontal: 7, paddingVertical: 2 },
  smallText: { fontSize: 11 },
});
