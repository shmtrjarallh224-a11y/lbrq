import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { Shipment, VEHICLE_LABELS, useApp } from "@/context/AppContext";
import { StatusBadge } from "@/components/StatusBadge";

export default function DriverOrdersScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, shipments, driverAcceptOrder } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const availableOrders = shipments.filter(
    (s) => s.status === "pending_driver" && !s.driverId
  );

  const nearby = availableOrders.filter(
    (s) => s.from === currentUser?.governorate
  );
  const other = availableOrders.filter(
    (s) => s.from !== currentUser?.governorate
  );

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const handleAccept = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    driverAcceptOrder(id);
    router.push({ pathname: "/set-price", params: { id } });
  };

  const renderOrder = ({ item, isNearby }: { item: Shipment; isNearby?: boolean }) => (
    <View style={[styles.card, isNearby && styles.cardNearby]}>
      {isNearby && (
        <View style={styles.nearbyBadge}>
          <Feather name="map-pin" size={11} color={colors.light.gold} />
          <Text style={styles.nearbyText}>قريب منك</Text>
        </View>
      )}

      <View style={styles.cardTop}>
        <View style={styles.typeIcon}>
          <Feather
            name={item.type === "transport" ? "truck" : "package"}
            size={18}
            color={colors.light.navy}
          />
        </View>
        <View style={styles.cardMeta}>
          <Text style={styles.cardCode}>{item.trackingCode}</Text>
          <Text style={styles.cardType}>
            {item.type === "transport" ? "نقلة كاملة" : "طرد"}
            {item.vehicleType ? ` • ${VEHICLE_LABELS[item.vehicleType]}` : ""}
            {item.weight ? ` • ${item.weight} كغ` : ""}
          </Text>
        </View>
        <Text style={styles.cardDate}>{item.createdAt}</Text>
      </View>

      <View style={styles.route}>
        <Text style={styles.routePlace} numberOfLines={1}>{item.to}</Text>
        <View style={styles.routeArrow}>
          <Feather name="arrow-left" size={12} color={colors.light.mutedForeground} />
        </View>
        <Text style={[styles.routePlace, styles.routeFrom]} numberOfLines={1}>
          {item.from}
        </Text>
      </View>

      {item.cargoDescription && (
        <Text style={styles.cargo} numberOfLines={2}>
          {item.cargoDescription}
        </Text>
      )}

      <TouchableOpacity
        style={styles.acceptBtn}
        onPress={() => handleAccept(item.id)}
        activeOpacity={0.8}
      >
        <Feather name="check" size={16} color="#fff" />
        <Text style={styles.acceptBtnText}>قبول الطلب وتحديد السعر</Text>
      </TouchableOpacity>
    </View>
  );

  const sections = [
    ...(nearby.length > 0
      ? [{ title: "📍 قريبة منك", data: nearby, isNearby: true }]
      : []),
    ...(other.length > 0
      ? [{ title: "طلبات أخرى", data: other, isNearby: false }]
      : []),
  ];

  return (
    <View style={[styles.container, { paddingTop: topPadding + 16 }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.onlineBadge}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>متصل</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>الطلبات المتاحة</Text>
          <Text style={styles.subtitle}>
            {availableOrders.length} طلب في انتظارك
          </Text>
        </View>
        <View style={styles.avatarSmall}>
          <Feather name="user" size={18} color={colors.light.navy} />
        </View>
      </View>

      {availableOrders.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="inbox" size={50} color={colors.light.border} />
          <Text style={styles.emptyTitle}>لا توجد طلبات متاحة الآن</Text>
          <Text style={styles.emptySub}>
            ستصلك الطلبات من محافظتك أولاً عند توفرها
          </Text>
        </View>
      ) : (
        <FlatList
          data={sections.flatMap((s) => s.data.map((d) => ({ ...d, isNearby: s.isNearby, sectionTitle: s.title })))}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => renderOrder({ item, isNearby: item.isNearby })}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={() => (
            <View style={styles.listInfo}>
              <Feather name="info" size={13} color={colors.light.mutedForeground} />
              <Text style={styles.listInfoText}>
                الطلبات من محافظتك ({currentUser?.governorate}) تظهر أولاً
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  headerText: { flex: 1, gap: 2 },
  title: {
    fontFamily: "Cairo_700Bold",
    fontSize: 22,
    color: colors.light.foreground,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  onlineBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.light.success,
  },
  onlineText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 12,
    color: colors.light.success,
  },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  listInfo: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  listInfoText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    flex: 1,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardNearby: {
    borderColor: colors.light.gold,
    borderWidth: 1.5,
  },
  nearbyBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
    backgroundColor: colors.light.goldLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  nearbyText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 11,
    color: colors.light.gold,
  },
  cardTop: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 10,
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMeta: { flex: 1, gap: 3 },
  cardCode: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  cardType: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  cardDate: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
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
    fontSize: 14,
    color: colors.light.foreground,
    flex: 1,
    textAlign: "right",
  },
  routeFrom: {
    fontFamily: "Cairo_400Regular",
    color: colors.light.mutedForeground,
  },
  routeArrow: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cargo: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.foreground,
    textAlign: "right",
    lineHeight: 20,
    borderRightWidth: 3,
    borderRightColor: colors.light.gold,
    paddingRight: 10,
  },
  acceptBtn: {
    backgroundColor: colors.light.navy,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  acceptBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: "#fff",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  emptySub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },
});
