import { Feather } from "@expo/vector-icons";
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
import { VEHICLE_LABELS, useApp } from "@/context/AppContext";

export default function DriverProfileScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, logout, shipments } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const myOrders = shipments.filter((s) => s.driverId === currentUser?.id);
  const delivered = myOrders.filter((s) => s.status === "delivered").length;

  const handleLogout = () => {
    logout();
    router.replace("/onboarding");
  };

  if (!currentUser) return null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>ملفي الشخصي</Text>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{currentUser.name.charAt(0)}</Text>
        </View>
        <View style={styles.driverBadge}>
          <Feather name="truck" size={13} color={colors.light.gold} />
          <Text style={styles.driverBadgeText}>وكيل / صاحب مركبة</Text>
        </View>
        <Text style={styles.name}>{currentUser.name}</Text>
        <Text style={styles.governorate}>{currentUser.governorate}</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.rating}>★ {currentUser.rating.toFixed(1)}</Text>
          <View style={styles.dot} />
          <Text style={styles.trips}>{myOrders.length} رحلة</Text>
        </View>

        {currentUser.verified ? (
          <View style={styles.verifiedBadge}>
            <Feather name="shield" size={14} color={colors.light.success} />
            <Text style={styles.verifiedText}>وكيل موثق ✓</Text>
          </View>
        ) : (
          <View style={[styles.verifiedBadge, { backgroundColor: "#FEE2E2" }]}>
            <Feather name="clock" size={14} color="#991B1B" />
            <Text style={[styles.verifiedText, { color: "#991B1B" }]}>
              قيد التوثيق — تواصل مع مكتبنا
            </Text>
          </View>
        )}
      </View>

      {/* Vehicle */}
      {currentUser.vehicleType && (
        <View style={styles.vehicleCard}>
          <Text style={styles.cardTitle}>المركبة</Text>
          <View style={styles.vehicleRow}>
            <View style={styles.vehicleIcon}>
              <Feather name="truck" size={22} color={colors.light.navy} />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleType}>
                {VEHICLE_LABELS[currentUser.vehicleType]}
              </Text>
              {currentUser.licensePlate && (
                <Text style={styles.vehiclePlate}>{currentUser.licensePlate}</Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{myOrders.length}</Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{delivered}</Text>
          <Text style={styles.statLabel}>مُسلَّمة</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{currentUser.rating.toFixed(1)} ★</Text>
          <Text style={styles.statLabel}>التقييم</Text>
        </View>
      </View>

      {/* Contact */}
      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>بيانات التواصل</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoVal}>{currentUser.phone}</Text>
          <Text style={styles.infoKey}>الجوال</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoVal}>{currentUser.email}</Text>
          <Text style={styles.infoKey}>البريد</Text>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
        <Feather name="log-out" size={18} color="#991B1B" />
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.background },
  content: { paddingHorizontal: 20, gap: 14 },
  pageTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.foreground,
    textAlign: "right",
  },
  profileCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.light.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: { fontFamily: "Cairo_700Bold", fontSize: 34, color: colors.light.navy },
  driverBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(232,160,32,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  driverBadgeText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 12,
    color: colors.light.gold,
  },
  name: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
  },
  governorate: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  ratingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  rating: { fontFamily: "Cairo_600SemiBold", fontSize: 15, color: colors.light.gold },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.4)" },
  trips: { fontFamily: "Cairo_400Regular", fontSize: 14, color: "rgba(255,255,255,0.7)" },
  verifiedBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, color: colors.light.success },
  vehicleCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  cardTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  vehicleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  vehicleIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  vehicleInfo: { gap: 4 },
  vehicleType: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  vehiclePlate: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  statsRow: { flexDirection: "row-reverse", gap: 10 },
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
  statNum: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.light.navy },
  statLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  infoRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  infoKey: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground },
  infoVal: { fontFamily: "Cairo_500Medium", fontSize: 14, color: colors.light.foreground },
  logoutBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#FEE2E2",
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 4,
  },
  logoutText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, color: "#991B1B" },
});
