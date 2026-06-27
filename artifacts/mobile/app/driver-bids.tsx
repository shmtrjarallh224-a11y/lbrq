import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { BidCard } from "@/components/BidCard";

export default function DriverBidsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, acceptBid } = useApp();

  const shipment = shipments.find((s) => s.id === id);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment || !shipment.bids || shipment.bids.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>عروض الأسعار</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.notFound}>
          <Feather name="clock" size={48} color={colors.light.border} />
          <Text style={styles.notFoundText}>لا توجد عروض بعد</Text>
          <Text style={styles.notFoundSub}>ستصلك إشعار فور وصول عرض من الوكلاء</Text>
        </View>
      </View>
    );
  }

  const handleAccept = (bidId: string) => {
    acceptBid(id!, bidId);
    // Navigate to payment screen after accepting bid
    router.replace({ pathname: "/payment", params: { id } });
  };

  // Sort bids by price ascending (cheapest first)
  const sortedBids = [...shipment.bids].sort((a, b) => a.price - b.price);
  const cheapestId = sortedBids[0]?.id;

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>عروض الأسعار</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Info Bar */}
      <View style={styles.infoBar}>
        <View style={styles.routeInfo}>
          <Text style={styles.routeText} numberOfLines={1}>
            {shipment.from} ← {shipment.to}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{shipment.bids.length} عروض</Text>
        </View>
      </View>

      {/* Contact hidden notice */}
      <View style={styles.hiddenNotice}>
        <Feather name="eye-off" size={14} color="#92400E" />
        <Text style={styles.hiddenText}>
          بيانات التواصل مخفية — ستظهر بعد اختيار العرض وإتمام الدفع
        </Text>
      </View>

      <View style={styles.notice}>
        <Feather name="info" size={14} color={colors.light.gold} />
        <Text style={styles.noticeText}>
          جميع الوكلاء موثقون بضمانات كاملة. اختر العرض الأنسب — الأرخص مميز بـ ⭐
        </Text>
      </View>

      <FlatList
        data={sortedBids}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            {item.id === cheapestId && (
              <View style={styles.cheapestLabel}>
                <Text style={styles.cheapestText}>⭐ الأقل سعراً</Text>
              </View>
            )}
            <BidCard
              bid={item}
              onAccept={() => handleAccept(item.id)}
              isCheapest={item.id === cheapestId}
            />
          </View>
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 40 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  infoBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  routeInfo: { flex: 1 },
  routeText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  countBadge: {
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  countText: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.navy },
  hiddenNotice: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: "#FEF3C7",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  hiddenText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#92400E",
    textAlign: "right",
    lineHeight: 18,
  },
  notice: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: colors.light.goldLight,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  noticeText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.navy,
    textAlign: "right",
    lineHeight: 20,
  },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  cheapestLabel: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-end",
    marginBottom: 6,
  },
  cheapestText: { fontFamily: "Cairo_700Bold", fontSize: 12, color: "#065F46" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 30 },
  notFoundText: { fontFamily: "Cairo_600SemiBold", fontSize: 18, color: colors.light.foreground },
  notFoundSub: { fontFamily: "Cairo_400Regular", fontSize: 14, color: colors.light.mutedForeground, textAlign: "center", lineHeight: 22 },
});
