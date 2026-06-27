import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, customerPayment } = useApp();

  const shipment = shipments.find((s) => s.id === id);
  const [selected, setSelected] = useState<PaymentMethod | null>(null);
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
  const commission = Math.round(amount * 0.065);
  const net = amount - commission;

  const handlePay = () => {
    if (!selected) return;
    Alert.alert(
      "تأكيد الدفع",
      `هل تريد الدفع بـ ${PAYMENT_METHOD_LABELS[selected]}؟\nالمبلغ: ${amount.toLocaleString()} ر.ي`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "تأكيد الدفع",
          onPress: () => {
            setLoading(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setTimeout(() => {
              customerPayment(id!, selected);
              setLoading(false);
              router.replace("/(tabs)/orders");
            }, 1500);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Header */}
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
          <View style={styles.amountBreakdown}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownVal}>{commission.toLocaleString()} ر.ي</Text>
              <Text style={styles.breakdownKey}>عمولة البرق (6.5%)</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={[styles.breakdownVal, { color: "#10B981" }]}>{net.toLocaleString()} ر.ي</Text>
              <Text style={styles.breakdownKey}>صافي الوكيل</Text>
            </View>
          </View>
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
          style={[styles.payBtn, (!selected || loading) && styles.payBtnDisabled]}
          onPress={handlePay}
          disabled={!selected || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <Text style={styles.payBtnText}>جارٍ المعالجة...</Text>
          ) : (
            <>
              <Feather name="check-circle" size={20} color="#fff" />
              <Text style={styles.payBtnText}>
                ادفع {amount.toLocaleString()} ر.ي
                {selected ? ` عبر ${PAYMENT_METHOD_LABELS[selected]}` : ""}
              </Text>
            </>
          )}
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
  amountBreakdown: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
    paddingTop: 10,
    gap: 6,
  },
  breakdownRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownKey: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
  },
  breakdownVal: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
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
  paymentLeft: {
    width: 24,
    alignItems: "center",
  },
  radioEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.light.border,
  },
  radioFilled: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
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
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  hideNotice: {
    backgroundColor: "#FEF3C7",
    borderRadius: 14,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  hideTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: "#92400E",
    textAlign: "right",
  },
  hideBody: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "#92400E",
    textAlign: "right",
    lineHeight: 20,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.light.background,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
  },
  payBtn: {
    backgroundColor: "#10B981",
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  payBtnDisabled: { opacity: 0.4 },
  payBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#fff",
  },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, color: colors.light.mutedForeground },
});
