import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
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
  PaymentMethod,
  PAYMENT_METHOD_LABELS,
  useApp,
} from "@/context/AppContext";

interface PaymentOption {
  key: PaymentMethod;
  emoji: string;
  color: string;
  desc: string;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  { key: "jawali",       emoji: "📱", color: "#E53935", desc: "اتصالات يمن" },
  { key: "flooss",       emoji: "💳", color: "#1565C0", desc: "فلوسك — محافظ رقمية" },
  { key: "mobile_money", emoji: "📲", color: "#2E7D32", desc: "سبأفون" },
  { key: "m_floos",      emoji: "🪙", color: "#F57F17", desc: "جيب — المنصة الذهبية" },
  { key: "one_cash",     emoji: "💵", color: "#4527A0", desc: "ون كاش" },
  { key: "cash_app",     emoji: "💰", color: "#00695C", desc: "كاش" },
  { key: "banki_lite",   emoji: "🏦", color: "#283593", desc: "بنكي لايت" },
];

type ScreenPhase = "select" | "confirm" | "success";

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, customerPayment } = useApp();

  const shipment = shipments.find((s) => s.id === id);
  const [selected, setSelected] = useState<PaymentMethod | null>(null);
  const [phase, setPhase] = useState<ScreenPhase>("select");
  const [loading, setLoading] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>الطلب غير موجود</Text>
        </View>
      </View>
    );
  }

  const amount = shipment.priceQuote?.amount ?? shipment.price ?? 0;

  const handlePayPress = () => {
    if (!selected) return;
    setPhase("confirm");
  };

  const handleConfirm = () => {
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => {
      customerPayment(id!, selected!);
      setLoading(false);
      setPhase("success");
    }, 1500);
  };

  const handleCancel = () => {
    setPhase("select");
  };

  const handleDone = () => {
    router.replace("/(tabs)/orders");
  };

  // ─── Success Screen ───────────────────────────────────────────────────────
  if (phase === "success") {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Feather name="check-circle" size={64} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>تم الدفع بنجاح! 🎉</Text>
          <Text style={styles.successSub}>
            تم تأكيد طلبك وإتمام الدفع عبر {PAYMENT_METHOD_LABELS[selected!]}
          </Text>
          <View style={styles.successCard}>
            <View style={styles.successRow}>
              <Text style={styles.successVal}>{amount.toLocaleString()} ر.ي</Text>
              <Text style={styles.successKey}>المبلغ المدفوع</Text>
            </View>
            <View style={styles.successRow}>
              <Text style={styles.successVal}>{shipment.trackingCode}</Text>
              <Text style={styles.successKey}>رمز التتبع</Text>
            </View>
            <View style={[styles.successRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={[styles.successVal, { color: "#10B981" }]}>مؤكد</Text>
              <Text style={styles.successKey}>الحالة</Text>
            </View>
          </View>
          <View style={styles.infoBox}>
            <Feather name="shield" size={15} color="#10B981" />
            <Text style={styles.infoText}>
              بيانات تواصل الوكيل (الهاتف والواتساب) متاحة الآن في تفاصيل الطلب
            </Text>
          </View>
          <TouchableOpacity style={styles.doneBtn} onPress={handleDone} activeOpacity={0.8}>
            <Text style={styles.doneBtnText}>عرض طلباتي</Text>
            <Feather name="arrow-left" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ─── Confirm Screen ───────────────────────────────────────────────────────
  if (phase === "confirm") {
    const option = PAYMENT_OPTIONS.find((o) => o.key === selected);
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تأكيد الدفع</Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={styles.confirmContainer}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmEmoji}>{option?.emoji ?? "💳"}</Text>
            <Text style={styles.confirmMethod}>
              {PAYMENT_METHOD_LABELS[selected!]}
            </Text>
            <Text style={styles.confirmDesc}>{option?.desc}</Text>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmAmountRow}>
              <Text style={styles.confirmAmountLabel}>المبلغ الإجمالي</Text>
              <Text style={styles.confirmAmountValue}>{amount.toLocaleString()} ر.ي</Text>
            </View>
            <View style={styles.confirmTrackRow}>
              <Text style={styles.confirmTrackLabel}>رمز التتبع</Text>
              <Text style={styles.confirmTrackValue}>{shipment.trackingCode}</Text>
            </View>
          </View>

          <View style={styles.secureNotice}>
            <Feather name="lock" size={14} color="#065F46" />
            <Text style={styles.secureText}>
              عملية الدفع محمية ومشفرة. بعد التأكيد تظهر بيانات تواصل الوكيل كاملة.
            </Text>
          </View>

          <View style={styles.confirmBtns}>
            <TouchableOpacity
              style={[styles.confirmPayBtn, loading && styles.btnLoading]}
              onPress={handleConfirm}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <Text style={styles.confirmPayBtnText}>جارٍ المعالجة...</Text>
              ) : (
                <>
                  <Feather name="check-circle" size={20} color="#fff" />
                  <Text style={styles.confirmPayBtnText}>
                    تأكيد الدفع — {amount.toLocaleString()} ر.ي
                  </Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleCancel}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelBtnText}>تغيير طريقة الدفع</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ─── Select Payment Method Screen ─────────────────────────────────────────
  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إتمام الدفع</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Amount Card */}
        <View style={styles.amountCard}>
          <View style={styles.amountTop}>
            <Feather name="lock" size={16} color={colors.light.gold} />
            <Text style={styles.amountLabel}>المبلغ الإجمالي</Text>
          </View>
          <Text style={styles.amountValue}>{amount.toLocaleString()} ر.ي</Text>
          <View style={styles.trackingBadge}>
            <Text style={styles.trackingBadgeText}>{shipment.trackingCode}</Text>
          </View>
        </View>

        {/* Security Notice */}
        <View style={styles.secureNotice}>
          <Feather name="shield" size={15} color="#10B981" />
          <Text style={styles.secureText}>
            الدفع محمي ومشفر. بعد إتمام الدفع تظهر بيانات تواصل الوكيل كاملة
          </Text>
        </View>

        {/* Payment Methods */}
        <Text style={styles.sectionTitle}>اختر طريقة الدفع</Text>

        {PAYMENT_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.paymentCard,
              selected === option.key && styles.paymentCardSelected,
            ]}
            onPress={() => {
              setSelected(option.key);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            activeOpacity={0.8}
          >
            <View style={styles.paymentLeft}>
              {selected === option.key ? (
                <View style={[styles.radioFilled, { backgroundColor: option.color }]}>
                  <Feather name="check" size={12} color="#fff" />
                </View>
              ) : (
                <View style={styles.radioEmpty} />
              )}
            </View>
            <View style={styles.paymentInfo}>
              <Text style={[
                styles.paymentName,
                selected === option.key && { color: option.color },
              ]}>
                {option.emoji}  {PAYMENT_METHOD_LABELS[option.key]}
              </Text>
              <Text style={styles.paymentDesc}>{option.desc}</Text>
            </View>
            <View style={[styles.paymentDot, { backgroundColor: option.color + "20" }]}>
              <Text style={{ fontSize: 20 }}>{option.emoji}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Contact hiding notice */}
        <View style={styles.hideNotice}>
          <Text style={styles.hideTitle}>🔒 حماية بيانات التواصل</Text>
          <Text style={styles.hideBody}>
            قبل إتمام الدفع، تبقى بيانات التواصل (الهاتف، الواتساب) مخفية تماماً.
            بعد التأكيد تظهر كل المعلومات وتفتح قناة الدردشة.
          </Text>
        </View>
      </ScrollView>

      {/* Pay Button */}
      <View style={[styles.bottomBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.payBtn, !selected && styles.payBtnDisabled]}
          onPress={handlePayPress}
          disabled={!selected}
          activeOpacity={0.8}
        >
          <Feather name="check-circle" size={20} color="#fff" />
          <Text style={styles.payBtnText}>
            متابعة الدفع — {amount.toLocaleString()} ر.ي
            {selected ? ` عبر ${PAYMENT_METHOD_LABELS[selected]}` : ""}
          </Text>
        </TouchableOpacity>
      </View>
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
  amountCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 20,
    padding: 20,
    gap: 10,
    borderWidth: 2,
    borderColor: colors.light.gold,
  },
  amountTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  amountLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    textAlign: "right",
  },
  amountValue: {
    fontFamily: "Cairo_700Bold",
    fontSize: 40,
    color: colors.light.gold,
    textAlign: "right",
  },
  trackingBadge: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  trackingBadgeText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  secureNotice: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#ECFDF5",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  secureText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "#065F46",
    textAlign: "right",
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: -4,
  },
  paymentCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    padding: 14,
  },
  paymentCardSelected: {
    borderColor: colors.light.navy,
    backgroundColor: "#F0F3FA",
  },
  paymentLeft: { width: 24, alignItems: "center" },
  radioEmpty: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: colors.light.border,
  },
  radioFilled: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  paymentInfo: { flex: 1 },
  paymentName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  paymentDesc: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    marginTop: 2,
  },
  paymentDot: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  hideNotice: {
    backgroundColor: "#FEF3C7",
    borderRadius: 14, padding: 16, gap: 8,
    borderWidth: 1, borderColor: "#F59E0B",
  },
  hideTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 14,
    color: "#92400E", textAlign: "right",
  },
  hideBody: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: "#92400E", textAlign: "right", lineHeight: 20,
  },
  bottomBar: {
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: colors.light.background,
    borderTopWidth: 1, borderTopColor: colors.light.border,
  },
  payBtn: {
    backgroundColor: "#10B981",
    borderRadius: 14, paddingVertical: 16,
    flexDirection: "row-reverse",
    alignItems: "center", justifyContent: "center", gap: 8,
  },
  payBtnDisabled: { opacity: 0.4 },
  payBtnText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, color: colors.light.mutedForeground },

  // ── Confirm Screen
  confirmContainer: {
    flex: 1, paddingHorizontal: 20, paddingTop: 20, gap: 16,
    justifyContent: "flex-start",
  },
  confirmCard: {
    backgroundColor: colors.light.card,
    borderRadius: 20, padding: 24,
    alignItems: "center", gap: 10,
    borderWidth: 1, borderColor: colors.light.border,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  confirmEmoji: { fontSize: 48 },
  confirmMethod: {
    fontFamily: "Cairo_700Bold", fontSize: 20,
    color: colors.light.foreground,
  },
  confirmDesc: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground,
  },
  confirmDivider: {
    width: "100%", height: 1,
    backgroundColor: colors.light.border, marginVertical: 6,
  },
  confirmAmountRow: {
    width: "100%", flexDirection: "row-reverse",
    justifyContent: "space-between", alignItems: "center",
  },
  confirmAmountLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 14,
    color: colors.light.mutedForeground,
  },
  confirmAmountValue: {
    fontFamily: "Cairo_700Bold", fontSize: 26,
    color: colors.light.navy,
  },
  confirmTrackRow: {
    width: "100%", flexDirection: "row-reverse",
    justifyContent: "space-between", alignItems: "center",
  },
  confirmTrackLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground,
  },
  confirmTrackValue: {
    fontFamily: "Cairo_600SemiBold", fontSize: 13,
    color: colors.light.foreground,
  },
  confirmBtns: { gap: 10 },
  confirmPayBtn: {
    backgroundColor: "#10B981",
    borderRadius: 14, paddingVertical: 17,
    flexDirection: "row-reverse",
    alignItems: "center", justifyContent: "center", gap: 10,
  },
  btnLoading: { opacity: 0.6 },
  confirmPayBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
  cancelBtn: {
    backgroundColor: colors.light.muted,
    borderRadius: 14, paddingVertical: 14,
    alignItems: "center", justifyContent: "center",
  },
  cancelBtnText: {
    fontFamily: "Cairo_600SemiBold", fontSize: 14,
    color: colors.light.foreground,
  },

  // ── Success Screen
  successContainer: {
    flex: 1, paddingHorizontal: 24, paddingTop: 40,
    alignItems: "center", gap: 16,
  },
  successIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: "#ECFDF5",
    alignItems: "center", justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 24,
    color: colors.light.foreground, textAlign: "center",
  },
  successSub: {
    fontFamily: "Cairo_400Regular", fontSize: 14,
    color: colors.light.mutedForeground, textAlign: "center",
    lineHeight: 22,
  },
  successCard: {
    width: "100%",
    backgroundColor: colors.light.card,
    borderRadius: 16, padding: 16, gap: 12,
    borderWidth: 1, borderColor: colors.light.border,
    marginTop: 8,
  },
  successRow: {
    flexDirection: "row-reverse", justifyContent: "space-between",
    alignItems: "center", paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: colors.light.border,
  },
  successKey: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground,
  },
  successVal: {
    fontFamily: "Cairo_700Bold", fontSize: 15,
    color: colors.light.foreground,
  },
  infoBox: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8, width: "100%",
    backgroundColor: "#ECFDF5",
    borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: "#A7F3D0",
  },
  infoText: {
    flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13,
    color: "#065F46", textAlign: "right", lineHeight: 20,
  },
  doneBtn: {
    backgroundColor: colors.light.navy,
    borderRadius: 14, paddingVertical: 16,
    paddingHorizontal: 32,
    flexDirection: "row-reverse",
    alignItems: "center", gap: 10, marginTop: 8,
  },
  doneBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
});
