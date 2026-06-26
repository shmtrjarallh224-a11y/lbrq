import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import colors from "@/constants/colors";
import { Shipment } from "@/context/AppContext";
import { StatusBadge } from "./StatusBadge";

interface OrderCardProps {
  shipment: Shipment;
  onPress: () => void;
}

export function OrderCard({ shipment, onPress }: OrderCardProps) {
  const isTransport = shipment.type === "transport";

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.top}>
        <View style={styles.iconBox}>
          <Feather
            name={isTransport ? "truck" : "package"}
            size={20}
            color={colors.light.navy}
          />
        </View>
        <View style={styles.meta}>
          <Text style={styles.code}>{shipment.trackingCode}</Text>
          <Text style={styles.type}>
            {isTransport ? "نقلة كاملة" : "طرد"}
          </Text>
        </View>
        <StatusBadge status={shipment.status} small />
      </View>

      <View style={styles.route}>
        <Text style={styles.place} numberOfLines={1}>
          {shipment.to}
        </Text>
        <View style={styles.arrow}>
          <Feather name="arrow-left" size={14} color={colors.light.mutedForeground} />
        </View>
        <Text style={[styles.place, styles.placeFrom]} numberOfLines={1}>
          {shipment.from}
        </Text>
      </View>

      {shipment.price && (
        <View style={styles.footer}>
          <Feather name="chevron-left" size={16} color={colors.light.mutedForeground} />
          <Text style={styles.date}>{shipment.createdAt}</Text>
          <View style={{ flex: 1 }} />
          <Text style={styles.price}>{shipment.price.toLocaleString()} ر.ي</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
  },
  top: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  code: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  type: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  route: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.light.muted,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  place: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    flex: 1,
    textAlign: "right",
  },
  placeFrom: {
    color: colors.light.mutedForeground,
    fontFamily: "Cairo_400Regular",
  },
  arrow: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  date: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
  },
  price: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.navy,
  },
});
