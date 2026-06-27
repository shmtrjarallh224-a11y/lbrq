import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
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
import { OrderCard } from "@/components/OrderCard";

type Filter = "all" | "transport" | "parcel";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all",       label: "الكل"     },
  { key: "transport", label: "نقليات"   },
  { key: "parcel",    label: "طرود"     },
];

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { shipments, currentUser } = useApp();
  const [filter, setFilter] = useState<Filter>("all");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  // ── خاص بالمستخدم الحالي فقط ──
  const myShipments = shipments.filter(
    (s) => s.customerId === currentUser?.id
  );

  const filtered =
    filter === "all"
      ? myShipments
      : myShipments.filter((s) => s.type === filter);

  const renderItem = ({ item }: { item: Shipment }) => (
    <OrderCard
      shipment={item}
      onPress={() =>
        router.push({ pathname: "/order-detail", params: { id: item.id } })
      }
    />
  );

  return (
    <View style={[styles.container, { paddingTop: topPadding + 16 }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>طلباتي</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{myShipments.length}</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterText,
                filter === f.key && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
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
            <Feather name="inbox" size={44} color={colors.light.border} />
            <Text style={styles.emptyText}>لا توجد طلبات بعد</Text>
            <Text style={styles.emptySub}>
              ابدأ بإرسال طرد أو حجز ديانة من الصفحة الرئيسية
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  title: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.foreground,
    textAlign: "right",
  },
  badge: {
    backgroundColor: colors.light.navy,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
    minWidth: 28,
    alignItems: "center",
  },
  badgeText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: "#fff",
  },
  filterRow: {
    flexDirection: "row-reverse",
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.light.muted,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  filterTabActive: {
    backgroundColor: colors.light.navy,
    borderColor: colors.light.navy,
  },
  filterText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  filterTextActive: {
    color: "#fff",
    fontFamily: "Cairo_700Bold",
  },
  list: { paddingTop: 4 },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 16,
    color: colors.light.mutedForeground,
  },
  emptySub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
});
