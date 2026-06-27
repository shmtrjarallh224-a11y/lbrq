import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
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

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, shipments, notifications, markNotificationRead, unreadCount } =
    useApp();
  const [notifOpen, setNotifOpen] = useState(false);

  const user = currentUser;

  const myShipments = shipments.filter((s) => s.customerId === currentUser?.id);
  const myActive = myShipments.filter(
    (s) => s.status !== "delivered" && s.status !== "cancelled"
  );

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleBook = (type: "transport" | "parcel") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(type === "transport" ? "/book-transport" : "/send-parcel");
  };

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding + 12, paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ───────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => {
              setNotifOpen(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Feather name="bell" size={20} color={colors.light.navy} />
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.greetingName}>
              مرحباً، {user?.name?.split(" ")[0] ?? "بك"} 👋
            </Text>
            <Text style={styles.greetingText}>ماذا تريد اليوم؟</Text>
          </View>

          <View style={styles.logoBox}>
            <Text style={styles.logo}>⚡</Text>
          </View>
        </View>

        {/* ── Hero Banner ───────────────────────────────────────── */}
        <View style={styles.heroBanner}>
          {/* خط ذهبي علوي */}
          <View style={styles.heroBannerAccent} />
          <View style={styles.heroBannerBody}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroTitle}>شحن آمن عبر اليمن</Text>
              <Text style={styles.heroSub}>
                ربط المحافظات بشبكة نقل موثوقة وسريعة
              </Text>
              <View style={styles.heroBadges}>
                <View style={styles.heroBadge}>
                  <Feather name="shield" size={11} color={colors.light.gold} />
                  <Text style={styles.heroBadgeText}>ضمان 100%</Text>
                </View>
                <View style={styles.heroBadge}>
                  <Feather name="clock" size={11} color={colors.light.gold} />
                  <Text style={styles.heroBadgeText}>تتبع فوري</Text>
                </View>
              </View>
            </View>
            <View style={styles.heroIcon}>
              <Feather name="zap" size={36} color={colors.light.gold} />
            </View>
          </View>
        </View>

        {/* ── Quick Actions ─────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>الخدمات</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionCard, styles.actionTransport]}
            onPress={() => handleBook("transport")}
            activeOpacity={0.82}
          >
            <View style={styles.actionTop}>
              <View style={styles.actionIconWrap}>
                <Feather name="truck" size={26} color={colors.light.gold} />
              </View>
              <View style={[styles.actionArrowWrap, { backgroundColor: "rgba(232,160,32,0.15)" }]}>
                <Feather name="arrow-left" size={13} color={colors.light.gold} />
              </View>
            </View>
            <Text style={styles.actionTitle}>نقلة كاملة</Text>
            <Text style={styles.actionSub}>قاطرة · شاحنة · ديانة</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, styles.actionParcel]}
            onPress={() => handleBook("parcel")}
            activeOpacity={0.82}
          >
            <View style={styles.actionTop}>
              <View style={[styles.actionIconWrap, { backgroundColor: "rgba(26,39,68,0.08)" }]}>
                <Feather name="package" size={26} color={colors.light.navy} />
              </View>
              <View style={[styles.actionArrowWrap, { backgroundColor: "rgba(26,39,68,0.08)" }]}>
                <Feather name="arrow-left" size={13} color={colors.light.navy} />
              </View>
            </View>
            <Text style={[styles.actionTitle, { color: colors.light.navy }]}>أرسل طرداً</Text>
            <Text style={[styles.actionSub, { color: colors.light.mutedForeground }]}>
              كراتين · وثائق · رسائل
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Stats Row ─────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "rgba(232,160,32,0.12)" }]}>
              <Feather name="package" size={16} color={colors.light.gold} />
            </View>
            <Text style={styles.statNum}>{myShipments.length}</Text>
            <Text style={styles.statLabel}>طلباتي</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <View style={[styles.statIcon, { backgroundColor: "rgba(16,185,129,0.12)" }]}>
              <Feather name="shield" size={16} color={colors.light.success} />
            </View>
            <Text style={styles.statNum}>100%</Text>
            <Text style={styles.statLabel}>نسبة الأمان</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "rgba(16,185,129,0.12)" }]}>
              <Feather name="check-circle" size={16} color={colors.light.success} />
            </View>
            <Text style={styles.statNum}>
              {myShipments.filter((s) => s.status === "delivered").length}
            </Text>
            <Text style={styles.statLabel}>مكتملة</Text>
          </View>
        </View>

        {/* ── Active Shipments ──────────────────────────────────── */}
        {myActive.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionLabel}>شحناتي النشطة</Text>
            </View>
            <View style={styles.shipmentsList}>
              {myActive.map((s) => (
                <OrderCard
                  key={s.id}
                  shipment={s}
                  onPress={() =>
                    router.push({ pathname: "/order-detail", params: { id: s.id } })
                  }
                />
              ))}
            </View>
          </View>
        )}

        {myActive.length === 0 && (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name="inbox" size={32} color={colors.light.mutedForeground} />
            </View>
            <Text style={styles.emptyText}>لا توجد شحنات نشطة</Text>
            <Text style={styles.emptySubText}>
              اختر خدمة من الأعلى لبدء شحنة جديدة
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ── Notifications Modal ───────────────────────────────── */}
      <Modal visible={notifOpen} animationType="slide" presentationStyle="pageSheet">
        <View
          style={[
            styles.notifModal,
            { paddingTop: Platform.OS === "web" ? 40 : insets.top || 20 },
          ]}
        >
          <View style={styles.notifHeader}>
            <TouchableOpacity onPress={() => setNotifOpen(false)}>
              <Feather name="x" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.notifTitle}>الإشعارات</Text>
            <View style={{ width: 22 }} />
          </View>

          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 10 }}
          >
            {notifications.length === 0 && (
              <View style={styles.notifEmpty}>
                <Feather name="bell-off" size={40} color={colors.light.border} />
                <Text style={styles.notifEmptyText}>لا توجد إشعارات</Text>
              </View>
            )}
            {notifications.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[styles.notifItem, !n.read && styles.notifItemUnread]}
                onPress={() => {
                  markNotificationRead(n.id);
                  setNotifOpen(false);
                  router.push({ pathname: "/order-detail", params: { id: n.orderId } });
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.notifDot, n.read && { opacity: 0 }]} />
                <View style={styles.notifContent}>
                  <Text style={styles.notifItemTitle}>{n.title}</Text>
                  <Text style={styles.notifItemBody}>{n.body}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.background },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },

  // Header
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { fontSize: 22 },
  headerCenter: { flex: 1, alignItems: "flex-end", gap: 1 },
  greetingName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: colors.light.foreground,
    textAlign: "right",
  },
  greetingText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.border,
    position: "relative",
  },
  notifBadge: {
    position: "absolute",
    top: -3,
    left: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#E03C31",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: colors.light.background,
  },
  notifBadgeText: { fontFamily: "Cairo_700Bold", fontSize: 9, color: "#fff" },

  // Hero Banner — بطاقة بيضاء مع شريط ذهبي علوي
  heroBanner: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.light.border,
    shadowColor: colors.light.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  heroBannerAccent: {
    height: 4,
    backgroundColor: colors.light.gold,
  },
  heroBannerBody: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
    padding: 20,
  },
  heroLeft: { flex: 1, gap: 8 },
  heroTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.navy,
    textAlign: "right",
    lineHeight: 28,
  },
  heroSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 20,
  },
  heroBadges: { flexDirection: "row-reverse", gap: 8, marginTop: 4 },
  heroBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.light.goldLight,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  heroBadgeText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 11,
    color: colors.light.gold,
  },
  heroIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  // Section labels
  sectionLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: -8,
  },

  // Action Cards
  actionsRow: { flexDirection: "row-reverse", gap: 12 },
  actionCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  actionTransport: {
    backgroundColor: colors.light.navy,
  },
  actionParcel: {
    backgroundColor: colors.light.goldLight,
    borderWidth: 1.5,
    borderColor: colors.light.gold,
  },
  actionTop: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "rgba(232,160,32,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionArrowWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#fff",
    textAlign: "right",
  },
  actionSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.65)",
    textAlign: "right",
  },

  // Stats
  statsRow: {
    flexDirection: "row-reverse",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.light.card,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  statCardMiddle: {
    flex: 1.15,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statNum: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  statLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },

  // Section
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.light.gold,
  },
  shipmentsList: { gap: 10 },

  // Empty state
  empty: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: colors.light.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "center",
  },
  emptySubText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },

  // Notifications Modal
  notifModal: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  notifHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  notifTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  notifEmpty: {
    alignItems: "center",
    gap: 12,
    paddingTop: 60,
  },
  notifEmptyText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  notifItem: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  notifItemUnread: {
    borderColor: colors.light.gold,
    backgroundColor: colors.light.goldLight,
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.light.gold,
    marginTop: 6,
    flexShrink: 0,
  },
  notifContent: { flex: 1, gap: 3 },
  notifItemTitle: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  notifItemBody: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 20,
  },
});
