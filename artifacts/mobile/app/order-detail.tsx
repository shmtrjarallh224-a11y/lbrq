import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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
import {
  PAYMENT_METHOD_LABELS,
  VEHICLE_LABELS,
  useApp,
} from "@/context/AppContext";
import { StatusBadge } from "@/components/StatusBadge";
import { TrackingTimeline } from "@/components/TrackingTimeline";

// بيانات التواصل تظهر فقط بعد تأكيد الدفع
const CONTACT_VISIBLE_STATUSES = [
  "confirmed",
  "packed",
  "in_transit",
  "approaching",
  "arriving",
  "loaded",
  "on_the_way",
  "destination_reached",
  "delivered",
];

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, currentUser, customerAcceptPrice, customerRejectPrice } = useApp();

  const shipment = shipments.find((s) => s.id === id);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>لم يتم العثور على الطلب</Text>
        </View>
      </View>
    );
  }

  const contactVisible = CONTACT_VISIBLE_STATUSES.includes(shipment.status);

  const canChat =
    currentUser?.type === "customer" &&
    shipment.driverId &&
    contactVisible;

  const hasPriceOffer = shipment.status === "price_pending" && shipment.priceQuote;
  const isPendingPayment = shipment.status === "payment_pending";

  const handleAcceptPrice = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    customerAcceptPrice(id!);
    router.push({ pathname: "/payment", params: { id } });
  };

  const handleRejectPrice = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    customerRejectPrice(id!);
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Payment Pending Banner ── */}
        {isPendingPayment && (
          <TouchableOpacity
            style={styles.paymentBanner}
            onPress={() => router.push({ pathname: "/payment", params: { id } })}
            activeOpacity={0.85}
          >
            <View style={styles.paymentBannerLeft}>
              <Text style={styles.paymentBannerTitle}>💳 في انتظار إتمام الدفع</Text>
              <Text style={styles.paymentBannerSub}>
                المبلغ: {(shipment.priceQuote?.amount ?? 0).toLocaleString()} ر.ي
              </Text>
            </View>
            <View style={styles.paymentBannerBtn}>
              <Text style={styles.paymentBannerBtnText}>ادفع الآن</Text>
              <Feather name="arrow-left" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
        )}

        {/* ── Price Offer Banner ── */}
        {hasPriceOffer && (
          <View style={styles.priceOfferCard}>
            <View style={styles.priceOfferHeader}>
              <Feather name="tag" size={20} color={colors.light.gold} />
              <Text style={styles.priceOfferTitle}>💰 وصلتك تسعيرة من الوكيل</Text>
            </View>
            <Text style={styles.priceOfferAmount}>
              {shipment.priceQuote!.amount.toLocaleString()} ر.ي
            </Text>
            <View style={styles.priceOfferMeta}>
              <View style={styles.priceMetaItem}>
                <Feather name="clock" size={13} color={colors.light.mutedForeground} />
                <Text style={styles.priceMetaText}>
                  {shipment.priceQuote!.estimatedDays} يوم
                </Text>
              </View>
              <View style={styles.priceMetaItem}>
                <Feather name="user" size={13} color={colors.light.mutedForeground} />
                <Text style={styles.priceMetaText}>الاسم الأول فقط (مخفي قبل الاتفاق)</Text>
              </View>
            </View>
            {shipment.priceQuote!.note ? (
              <Text style={styles.priceNote}>{shipment.priceQuote!.note}</Text>
            ) : null}
            {/* Contact hidden notice */}
            <View style={styles.contactHiddenBar}>
              <Feather name="eye-off" size={13} color="#92400E" />
              <Text style={styles.contactHiddenText}>
                رقم الهاتف والواتساب مخفيان حتى قبول السعر وإتمام الدفع
              </Text>
            </View>
            <View style={styles.priceActions}>
              <TouchableOpacity
                style={styles.rejectBtn}
                onPress={handleRejectPrice}
                activeOpacity={0.8}
              >
                <Feather name="x" size={16} color="#991B1B" />
                <Text style={styles.rejectText}>رفض</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acceptBtn}
                onPress={handleAcceptPrice}
                activeOpacity={0.8}
              >
                <Feather name="check" size={16} color="#fff" />
                <Text style={styles.acceptText}>قبول والدفع</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── Top Card ── */}
        <View style={styles.topCard}>
          <View style={styles.topRow}>
            <StatusBadge status={shipment.status} />
            <View style={styles.typeTag}>
              <Feather
                name={shipment.type === "transport" ? "truck" : "package"}
                size={13}
                color={colors.light.mutedForeground}
              />
              <Text style={styles.typeText}>
                {shipment.type === "transport" ? "نقلة كاملة" : "طرد"}
              </Text>
            </View>
          </View>
          <Text style={styles.trackingCode}>{shipment.trackingCode}</Text>

          <View style={styles.routeBox}>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: colors.light.gold }]} />
              <View style={styles.routeDetails}>
                <Text style={styles.routeRole}>من</Text>
                <Text style={styles.routePlace}>{shipment.from}</Text>
              </View>
            </View>
            <View style={styles.routeDividerWrap}>
              <View style={styles.routeLine} />
              <Feather name="arrow-down" size={14} color={colors.light.mutedForeground} />
              <View style={styles.routeLine} />
            </View>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: colors.light.success }]} />
              <View style={styles.routeDetails}>
                <Text style={styles.routeRole}>إلى</Text>
                <Text style={styles.routePlace}>{shipment.to}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Details ── */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>تفاصيل الشحنة</Text>
          {shipment.vehicleType && (
            <View style={styles.detailRow}>
              <Text style={styles.detailVal}>{VEHICLE_LABELS[shipment.vehicleType]}</Text>
              <Text style={styles.detailKey}>المركبة</Text>
            </View>
          )}
          {shipment.weight != null && (
            <View style={styles.detailRow}>
              <Text style={styles.detailVal}>{shipment.weight} كغ</Text>
              <Text style={styles.detailKey}>الوزن التقريبي</Text>
            </View>
          )}
          {shipment.cargoDescription && (
            <View style={styles.detailRow}>
              <Text style={styles.detailVal}>{shipment.cargoDescription}</Text>
              <Text style={styles.detailKey}>المحتوى</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailVal}>{shipment.createdAt}</Text>
            <Text style={styles.detailKey}>تاريخ الطلب</Text>
          </View>
          {shipment.price != null && (
            <View style={styles.detailRow}>
              <Text style={styles.priceVal}>{shipment.price.toLocaleString()} ر.ي</Text>
              <Text style={styles.detailKey}>السعر الإجمالي</Text>
            </View>
          )}
          {shipment.commission != null && (
            <View style={styles.detailRow}>
              <Text style={styles.detailVal}>{shipment.commission.toLocaleString()} ر.ي</Text>
              <Text style={styles.detailKey}>عمولة البرق</Text>
            </View>
          )}
          {shipment.paymentMethod && (
            <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <View style={styles.payMethodBadge}>
                <Text style={styles.payMethodText}>
                  ✓ {PAYMENT_METHOD_LABELS[shipment.paymentMethod]}
                </Text>
              </View>
              <Text style={styles.detailKey}>طريقة الدفع</Text>
            </View>
          )}
        </View>

        {/* ── Driver / Agent ── */}
        {shipment.driverName && (
          <View style={styles.driverCard}>
            <Text style={styles.cardTitle}>الوكيل / السائق</Text>
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Feather name="user" size={22} color={colors.light.navy} />
              </View>
              <View style={styles.driverInfo}>
                <View style={styles.driverNameRow}>
                  {shipment.isVerifiedDriver && (
                    <Feather name="shield" size={13} color={colors.light.success} />
                  )}
                  <Text style={styles.driverName}>{shipment.driverName}</Text>
                </View>
                {/* Phone — shown only after payment confirmed */}
                {contactVisible && shipment.driverPhone ? (
                  <Text style={styles.driverPhone}>📱 {shipment.driverPhone}</Text>
                ) : (
                  <View style={styles.hiddenPhone}>
                    <Feather name="eye-off" size={11} color={colors.light.mutedForeground} />
                    <Text style={styles.hiddenPhoneText}>
                      يظهر الهاتف بعد إتمام الدفع
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {canChat && (
              <TouchableOpacity
                style={styles.chatBtn}
                onPress={() =>
                  router.push({ pathname: "/chat", params: { orderId: shipment.id } })
                }
                activeOpacity={0.8}
              >
                <Feather name="message-circle" size={18} color={colors.light.navy} />
                <Text style={styles.chatBtnText}>دردشة داخلية مع الوكيل</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Waiting for bids */}
        {shipment.status === "pending_driver" && shipment.bids && shipment.bids.length > 0 && (
          <TouchableOpacity
            style={styles.bidsCard}
            onPress={() => router.push({ pathname: "/driver-bids", params: { id: shipment.id } })}
            activeOpacity={0.85}
          >
            <View style={styles.bidsLeft}>
              <Text style={styles.bidsTitle}>🎯 وصلك {shipment.bids.length} عروض أسعار</Text>
              <Text style={styles.bidsSub}>اضغط لمقارنة العروض واختر الأنسب</Text>
            </View>
            <Feather name="arrow-left" size={20} color={colors.light.navy} />
          </TouchableOpacity>
        )}

        {/* Waiting for driver */}
        {shipment.status === "pending_driver" && (!shipment.bids || shipment.bids.length === 0) && (
          <View style={styles.waitingCard}>
            <View style={styles.waitingIcon}>
              <Feather name="clock" size={24} color={colors.light.gold} />
            </View>
            <View style={styles.waitingText}>
              <Text style={styles.waitingTitle}>بانتظار عروض الوكلاء</Text>
              <Text style={styles.waitingSub}>
                يتم إرسال طلبك لجميع الوكلاء في منطقتك. ستصلك إشعار فور وصول عرض
              </Text>
            </View>
          </View>
        )}

        {/* Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.cardTitle}>مراحل الشحنة</Text>
          <TrackingTimeline events={shipment.timeline} />
        </View>
      </ScrollView>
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
  content: { paddingHorizontal: 20, gap: 14, paddingTop: 4 },

  // Payment Pending Banner
  paymentBanner: {
    backgroundColor: "#10B981",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  paymentBannerLeft: { flex: 1, gap: 2 },
  paymentBannerTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff", textAlign: "right" },
  paymentBannerSub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "rgba(255,255,255,0.8)", textAlign: "right" },
  paymentBannerBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  paymentBannerBtnText: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#fff" },

  // Price Offer
  priceOfferCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    borderWidth: 2,
    borderColor: colors.light.gold,
  },
  priceOfferHeader: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  priceOfferTitle: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff", textAlign: "right", flex: 1 },
  priceOfferAmount: { fontFamily: "Cairo_700Bold", fontSize: 34, color: colors.light.gold, textAlign: "right" },
  priceOfferMeta: { flexDirection: "row-reverse", gap: 16 },
  priceMetaItem: { flexDirection: "row-reverse", alignItems: "center", gap: 5 },
  priceMetaText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "rgba(255,255,255,0.75)" },
  priceNote: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    textAlign: "right",
    lineHeight: 20,
    borderRightWidth: 3,
    borderRightColor: colors.light.gold,
    paddingRight: 10,
  },
  contactHiddenBar: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 10,
  },
  contactHiddenText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "#92400E",
    textAlign: "right",
    lineHeight: 18,
  },
  priceActions: { flexDirection: "row-reverse", gap: 10, marginTop: 4 },
  rejectBtn: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
    paddingVertical: 13,
  },
  rejectText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#991B1B" },
  acceptBtn: {
    flex: 2,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingVertical: 13,
  },
  acceptText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff" },

  // Top card
  topCard: {
    backgroundColor: colors.light.card,
    borderRadius: 18,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.light.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  topRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  typeTag: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.light.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: { fontFamily: "Cairo_500Medium", fontSize: 12, color: colors.light.mutedForeground },
  trackingCode: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.light.foreground, textAlign: "right" },
  routeBox: { backgroundColor: colors.light.background, borderRadius: 12, padding: 14, gap: 4 },
  routePoint: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 4 },
  routeDot: { width: 12, height: 12, borderRadius: 6 },
  routeDetails: { flex: 1, gap: 1 },
  routeRole: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground, textAlign: "right" },
  routePlace: { fontFamily: "Cairo_700Bold", fontSize: 16, color: colors.light.foreground, textAlign: "right" },
  routeDividerWrap: { flexDirection: "row", alignItems: "center", paddingRight: 5, gap: 4, paddingVertical: 2 },
  routeLine: { width: 1, height: 10, backgroundColor: colors.light.border },

  // Details
  detailsCard: { backgroundColor: colors.light.card, borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.light.border },
  cardTitle: { fontFamily: "Cairo_700Bold", fontSize: 16, color: colors.light.foreground, textAlign: "right", marginBottom: 4 },
  detailRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  detailKey: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground },
  detailVal: { fontFamily: "Cairo_500Medium", fontSize: 14, color: colors.light.foreground, textAlign: "right", flex: 1, paddingRight: 12 },
  priceVal: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.light.navy },
  payMethodBadge: { backgroundColor: "#ECFDF5", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: "#A7F3D0" },
  payMethodText: { fontFamily: "Cairo_600SemiBold", fontSize: 13, color: "#065F46" },

  // Driver
  driverCard: { backgroundColor: colors.light.card, borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.light.border },
  driverRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  driverAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.light.goldLight, alignItems: "center", justifyContent: "center" },
  driverInfo: { flex: 1, gap: 4 },
  driverNameRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  driverName: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.foreground },
  driverPhone: { fontFamily: "Cairo_600SemiBold", fontSize: 13, color: colors.light.navy, textAlign: "right" },
  hiddenPhone: { flexDirection: "row-reverse", alignItems: "center", gap: 5 },
  hiddenPhoneText: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground },
  chatBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  chatBtnText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy },

  // Bids
  bidsCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.light.navy,
    borderRadius: 14,
    padding: 16,
  },
  bidsLeft: { flex: 1, gap: 3 },
  bidsTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff", textAlign: "right" },
  bidsSub: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "rgba(255,255,255,0.7)", textAlign: "right" },

  // Waiting
  waitingCard: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#FEF3C7",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  waitingIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(232,160,32,0.15)", alignItems: "center", justifyContent: "center" },
  waitingText: { flex: 1, gap: 4 },
  waitingTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#92400E", textAlign: "right" },
  waitingSub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "#92400E", textAlign: "right", lineHeight: 20 },

  // Timeline
  timelineCard: { backgroundColor: colors.light.card, borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.light.border },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, color: colors.light.mutedForeground },
});
