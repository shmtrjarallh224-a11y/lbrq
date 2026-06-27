import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import colors from "@/constants/colors";
import { DriverBid } from "@/context/AppContext";

// DriverBid is defined in AppContext
import * as Haptics from "expo-haptics";

const VEHICLE_LABELS: Record<string, string> = {
  trailer: "قاطرة",
  large_truck: "شاحنة كبيرة",
  medium_truck: "شاحنة متوسطة",
  pickup: "ديانة",
};

interface BidCardProps {
  bid: DriverBid;
  onAccept: () => void;
  isCheapest?: boolean;
}

export function BidCard({ bid, onAccept, isCheapest }: BidCardProps) {
  const handleAccept = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAccept();
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Feather name="user" size={22} color={colors.light.navy} />
        </View>
        <View style={styles.driverInfo}>
          <View style={styles.nameRow}>
            {bid.verified && (
              <Feather name="shield" size={14} color={colors.light.success} />
            )}
            <Text style={styles.name}>{bid.driverName}</Text>
          </View>
          <Text style={styles.region}>{bid.region} • {VEHICLE_LABELS[bid.vehicleType]}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{bid.tripsCount}</Text>
          <Text style={styles.statLabel}>رحلة</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{bid.rating} ★</Text>
          <Text style={styles.statLabel}>التقييم</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{bid.estimatedHours} س</Text>
          <Text style={styles.statLabel}>المدة</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.acceptBtn}
          onPress={handleAccept}
          activeOpacity={0.8}
        >
          <Text style={styles.acceptText}>قبول العرض</Text>
        </TouchableOpacity>
        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>السعر</Text>
          <Text style={styles.price}>
            {bid.price.toLocaleString()} ر.ي
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.light.border,
    gap: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  driverInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
  },
  name: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
  },
  region: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  stats: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.muted,
    borderRadius: 10,
    paddingVertical: 10,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statValue: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
  },
  statLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colors.light.border,
  },
  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  priceBox: {
    flex: 1,
    alignItems: "flex-end",
  },
  priceLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
  },
  price: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.navy,
  },
  acceptBtn: {
    backgroundColor: colors.light.navy,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: colors.radius,
  },
  acceptText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: "#fff",
  },
});
