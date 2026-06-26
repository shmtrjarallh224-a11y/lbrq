import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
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
import { Shipment, useApp } from "@/context/AppContext";
import { StatusBadge } from "@/components/StatusBadge";

export default function DriverActiveScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, shipments } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const myOrders = shipments.filter((s) => s.driverId === currentUser?.id);

  const renderItem = ({ item }: { item: Shipment }) => {
    const canChat =
      item.status === "driver_accepted" ||
      item.status === "price_pending" ||
      item.status === "confirmed" ||
      item.status === "in_transit" ||
      item.status === "arriving";

    const needsPrice = item.status === "driver_accepted";

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <StatusBadge status={item.status} small />
          <Text style={styles.code}>{item.trackingCode}</Text>
        </View>

        <View style={styles.route}>
          <Text style={styles.routePlace} numberOfLines={1}>{item.to}</Text>
          <Feather name="arrow-left" size={14} color={colors.light.mutedForeground} />
          <Text style={[styles.routePlace, styles.routeFrom]} numberOfLines={1}>
            {item.from}
          </Text>
        </View>

        {item.priceQuote && (
          <View style={styles.priceRow}>
            <Text style={styles.priceAmount}>
              {item.priceQuote.amount.toLocaleString()} ر.ي
            </Text>
            <Text style={styles.priceLabel}>التسعيرة المرسلة</Text>
          </View>
        )}

        <View style={styles.actions}>
          {canChat && (
            <TouchableOpacity
              style={styles.chatBtn}
              onPress={() =>
                router.push({ pathname: "/chat", params: { orderId: item.id } })
              }
              activeOpacity={0.8}
            >
              <Feather name="message-circle" size={16} color={colors.light.navy} />
              <Text style={styles.chatBtnText}>الدردشة</Text>
            </TouchableOpacity>
          )}
          {needsPrice && (
            <TouchableOpacity
              style={styles.priceBtn}
              onPress={() =>
                router.push({ pathname: "/set-price", params: { id: item.id } })
              }
              activeOpacity={0.8}
            >
              <Feather name="tag" size={16} color="#fff" />
              <Text style={styles.priceBtnText}>إرسال التسعيرة</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding + 16 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>طلباتي النشطة</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{myOrders.length}</Text>
        </View>
      </View>

      <FlatList
        data={myOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="truck" size={46} color={colors.light.border} />
            <Text style={styles.emptyTitle}>لا توجد طلبات نشطة</Text>
            <Text style={styles.emptySub}>
              اقبل طلباً من قائمة الطلبات المتاحة للبدء
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontFamily: "Cairo_700Bold",
    fontSize: 24,
    color: colors.light.foreground,
    textAlign: "right",
  },
  countBadge: {
    backgroundColor: colors.light.navy,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
    minWidth: 28,
    alignItems: "center",
  },
  countText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: "#fff",
  },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  card: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  cardTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  code: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  route: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.light.muted,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  routePlace: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 15,
    color: colors.light.foreground,
    flex: 1,
    textAlign: "right",
  },
  routeFrom: { fontFamily: "Cairo_400Regular", color: colors.light.mutedForeground },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "baseline",
    gap: 8,
    paddingHorizontal: 4,
  },
  priceLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
  },
  priceAmount: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.navy,
  },
  actions: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  chatBtn: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  chatBtnText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.navy,
  },
  priceBtn: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.light.navy,
    borderRadius: 12,
    paddingVertical: 12,
  },
  priceBtnText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: "#fff",
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  emptySub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },
});
