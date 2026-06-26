import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { OrderCard } from "@/components/OrderCard";
import { StatusBadge } from "@/components/StatusBadge";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, shipments } = useApp();

  const active = shipments.filter(
    (s) => s.status !== "delivered" && s.status !== "cancelled"
  );

  const handleBook = (type: "transport" | "parcel") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (type === "transport") {
      router.push("/book-transport");
    } else {
      router.push("/send-parcel");
    }
  };

  const topPadding =
    Platform.OS === "web"
      ? 67
      : insets.top;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.notifBtn}>
          <Feather name="bell" size={20} color={colors.light.navy} />
        </View>
        <View style={styles.greeting}>
          <Text style={styles.greetingName}>{user.name.split(" ")[0]} 👋</Text>
          <Text style={styles.greetingText}>مرحباً بك في واصِل</Text>
        </View>
        <View style={styles.logoBox}>
          <Text style={styles.logo}>واصِل</Text>
        </View>
      </View>

      {/* Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerText}>
          <Text style={styles.bannerTitle}>شحن آمن وموثوق</Text>
          <Text style={styles.bannerSub}>
            من أي محافظة إلى أي محافظة بضمانة 100%
          </Text>
        </View>
        <View style={styles.bannerIcon}>
          <Feather name="shield" size={38} color={colors.light.gold} />
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>ماذا تريد؟</Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionCard, styles.actionTransport]}
          onPress={() => handleBook("transport")}
          activeOpacity={0.8}
        >
          <View style={styles.actionIconBox}>
            <Feather name="truck" size={28} color={colors.light.gold} />
          </View>
          <Text style={styles.actionTitle}>نقلة كاملة</Text>
          <Text style={styles.actionSub}>قاطرة • شاحنة • ديانة</Text>
          <View style={styles.actionArrow}>
            <Feather name="arrow-left" size={14} color="rgba(255,255,255,0.7)" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, styles.actionParcel]}
          onPress={() => handleBook("parcel")}
          activeOpacity={0.8}
        >
          <View style={[styles.actionIconBox, { backgroundColor: "rgba(26,39,68,0.1)" }]}>
            <Feather name="package" size={28} color={colors.light.navy} />
          </View>
          <Text style={[styles.actionTitle, { color: colors.light.navy }]}>أرسل طرداً</Text>
          <Text style={[styles.actionSub, { color: colors.light.mutedForeground }]}>
            كراتين • وثائق • رسائل
          </Text>
          <View style={[styles.actionArrow, { backgroundColor: "rgba(26,39,68,0.1)" }]}>
            <Feather name="arrow-left" size={14} color={colors.light.navy} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Feather name="package" size={18} color={colors.light.gold} />
          <Text style={styles.statNum}>{user.totalOrders}</Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={[styles.statCard, { flex: 1.2 }]}>
          <Feather name="shield" size={18} color={colors.light.success} />
          <Text style={styles.statNum}>100%</Text>
          <Text style={styles.statLabel}>نسبة الأمان والضمان</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="check-circle" size={18} color={colors.light.success} />
          <Text style={styles.statNum}>{user.completedOrders}</Text>
          <Text style={styles.statLabel}>مكتملة</Text>
        </View>
      </View>

      {/* Active Shipments */}
      {active.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>شحناتي النشطة</Text>
          <View style={styles.shipmentsList}>
            {active.map((s) => (
              <OrderCard
                key={s.id}
                shipment={s}
                onPress={() =>
                  router.push({
                    pathname: "/order-detail",
                    params: { id: s.id },
                  })
                }
              />
            ))}
          </View>
        </>
      )}

      {active.length === 0 && (
        <View style={styles.empty}>
          <Feather name="inbox" size={40} color={colors.light.border} />
          <Text style={styles.emptyText}>لا توجد شحنات نشطة حالياً</Text>
          <Text style={styles.emptySubText}>اضغط على أحد الخيارات أعلاه لبدء شحنة جديدة</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  content: {
    paddingHorizontal: 20,
    gap: 0,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  logoBox: {
    flex: 1,
  },
  logo: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.navy,
    textAlign: "right",
  },
  greeting: {
    flex: 2,
    gap: 2,
  },
  greetingText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  greetingName: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.light.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  banner: {
    backgroundColor: colors.light.navy,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 24,
    gap: 12,
  },
  bannerText: {
    flex: 1,
    gap: 6,
  },
  bannerTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#fff",
    textAlign: "right",
  },
  bannerSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    textAlign: "right",
  },
  bannerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(232,160,32,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row-reverse",
    gap: 12,
    marginBottom: 16,
  },
  actionCard: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    gap: 8,
    position: "relative",
    overflow: "hidden",
  },
  actionTransport: {
    backgroundColor: colors.light.navy,
  },
  actionParcel: {
    backgroundColor: colors.light.goldLight,
    borderWidth: 1.5,
    borderColor: colors.light.gold,
  },
  actionIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(232,160,32,0.15)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
  },
  actionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "#fff",
    textAlign: "right",
  },
  actionSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    textAlign: "right",
  },
  actionArrow: {
    position: "absolute",
    bottom: 16,
    left: 16,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row-reverse",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  statNum: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.navy,
  },
  statLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  shipmentsList: {
    gap: 12,
    marginBottom: 12,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 10,
  },
  emptyText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 16,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  emptySubText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },
});
