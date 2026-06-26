import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { GovernorateSelector } from "@/components/GovernorateSelector";
import { useApp } from "@/context/AppContext";

const PRICE_PER_KG = 300;

export default function SendParcelScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment } = useApp();

  const [step, setStep] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [weight, setWeight] = useState("");
  const [description, setDescription] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");

  const canNext1 = !!from && !!to && from !== to;
  const canNext2 = !!weight && parseFloat(weight) > 0 && !!description;
  const canSubmit = !!senderName && !!senderPhone;

  const calculatedPrice =
    weight ? Math.round(parseFloat(weight) * PRICE_PER_KG) : 0;

  const handleSubmit = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = "s" + Date.now();
    const trackingCode = "WS-2024-" + Math.floor(10000 + Math.random() * 90000);

    addShipment({
      id,
      trackingCode,
      type: "parcel",
      from,
      to,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
      weight: parseFloat(weight),
      cargoDescription: description,
      price: calculatedPrice,
      isVerifiedDriver: true,
      timeline: [
        { status: "pending", label: "تم تسجيل الطرد", time: "الآن", completed: true, current: false },
        { status: "confirmed", label: "تم الفحص والتغليف الأمني", time: "", completed: false, current: true },
        { status: "in_transit", label: "قيد الشحن", time: "", completed: false, current: false },
        { status: "arriving", label: "وصل لمنطقتك", time: "", completed: false, current: false },
        { status: "delivered", label: "تم التسليم", time: "", completed: false, current: false },
      ],
    });

    router.replace("/(tabs)/orders");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : router.back())}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>أرسل طرداً</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Steps */}
        <View style={styles.steps}>
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <View style={[styles.stepDot, step >= s && styles.stepDotActive]}>
                {step > s ? (
                  <Feather name="check" size={12} color="#fff" />
                ) : (
                  <Text style={[styles.stepNum, step === s && styles.stepNumActive]}>
                    {s}
                  </Text>
                )}
              </View>
              {s < 3 && (
                <View style={[styles.stepLine, step > s && styles.stepLineActive]} />
              )}
            </React.Fragment>
          ))}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>من أين وإلى أين؟</Text>
              <Text style={styles.stepSub}>نحدد خط الشحن المناسب لطردك</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>محافظة الإرسال</Text>
                <GovernorateSelector
                  value={from}
                  onChange={setFrom}
                  placeholder="اختر محافظة الإرسال"
                  excludeValue={to}
                />
              </View>

              <View style={styles.swapRow}>
                <View style={styles.swapLine} />
                <TouchableOpacity
                  style={styles.swapBtn}
                  onPress={() => { const t = from; setFrom(to); setTo(t); }}
                >
                  <Feather name="repeat" size={16} color={colors.light.navy} />
                </TouchableOpacity>
                <View style={styles.swapLine} />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>محافظة الاستلام</Text>
                <GovernorateSelector
                  value={to}
                  onChange={setTo}
                  placeholder="اختر محافظة الاستلام"
                  excludeValue={from}
                />
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>تفاصيل الطرد</Text>
              <Text style={styles.stepSub}>ندرس وزن ومحتوى طردك لتحديد السعر</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>الوزن التقريبي (كغ) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: 5"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="numeric"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>محتوى الطرد *</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="مثال: ملابس وهدايا"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                  textAlignVertical="top"
                />
              </View>

              {weight && parseFloat(weight) > 0 && (
                <View style={styles.pricePreview}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceAmount}>
                      {calculatedPrice.toLocaleString()} ر.ي
                    </Text>
                    <Text style={styles.priceLabel}>السعر التقديري</Text>
                  </View>
                  <Text style={styles.priceSub}>
                    {parseFloat(weight)} كغ × {PRICE_PER_KG} ر.ي
                  </Text>
                  <View style={styles.priceFeatures}>
                    <View style={styles.feature}>
                      <Feather name="shield" size={13} color={colors.light.success} />
                      <Text style={styles.featureText}>تغليف أمني بلاصق واصِل</Text>
                    </View>
                    <View style={styles.feature}>
                      <Feather name="check-circle" size={13} color={colors.light.success} />
                      <Text style={styles.featureText}>ضمانة 100% على الطرد</Text>
                    </View>
                    <View style={styles.feature}>
                      <Feather name="bell" size={13} color={colors.light.success} />
                      <Text style={styles.featureText}>إشعارات تتبع فورية</Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>بيانات الراسل</Text>
              <Text style={styles.stepSub}>نتواصل معك عند وصول الطرد</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>الاسم الكامل *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="اسمك الكامل"
                  value={senderName}
                  onChangeText={setSenderName}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>رقم الهاتف *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="77xxxxxxx"
                  value={senderPhone}
                  onChangeText={setSenderPhone}
                  keyboardType="phone-pad"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.finalSummary}>
                <Text style={styles.summaryTitle}>ملخص الطلب</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{from}</Text>
                  <Text style={styles.summaryKey}>من</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{to}</Text>
                  <Text style={styles.summaryKey}>إلى</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{weight} كغ</Text>
                  <Text style={styles.summaryKey}>الوزن</Text>
                </View>
                <View style={[styles.summaryRow, styles.priceRow]}>
                  <Text style={styles.finalPrice}>{calculatedPrice.toLocaleString()} ر.ي</Text>
                  <Text style={styles.summaryKey}>المبلغ الإجمالي</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Button */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.nextBtn,
              ((step === 1 && !canNext1) ||
               (step === 2 && !canNext2) ||
               (step === 3 && !canSubmit)) && styles.nextBtnDisabled,
            ]}
            onPress={() => {
              if (step === 3) handleSubmit();
              else {
                setStep(step + 1);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            disabled={
              (step === 1 && !canNext1) ||
              (step === 2 && !canNext2) ||
              (step === 3 && !canSubmit)
            }
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>
              {step === 3 ? "تأكيد الشحن ودفع " + calculatedPrice.toLocaleString() + " ر.ي" : "التالي"}
            </Text>
            <Feather name={step === 3 ? "check" : "arrow-left"} size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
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
  steps: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.light.border,
  },
  stepDotActive: {
    backgroundColor: colors.light.navy,
    borderColor: colors.light.navy,
  },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.mutedForeground },
  stepNumActive: { color: "#fff" },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.light.border },
  stepLineActive: { backgroundColor: colors.light.navy },
  body: { paddingHorizontal: 20, gap: 16 },
  stepContent: { gap: 16 },
  stepTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 22,
    color: colors.light.foreground,
    textAlign: "right",
  },
  stepSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 22,
    marginTop: -8,
  },
  field: { gap: 8 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  input: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
  },
  textarea: { minHeight: 90, paddingTop: 12 },
  swapRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, marginVertical: -4 },
  swapLine: { flex: 1, height: 1, backgroundColor: colors.light.border },
  swapBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  pricePreview: {
    backgroundColor: colors.light.navy,
    borderRadius: 16,
    padding: 18,
    gap: 10,
  },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "baseline",
    gap: 8,
  },
  priceLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    textAlign: "right",
    flex: 1,
  },
  priceAmount: {
    fontFamily: "Cairo_700Bold",
    fontSize: 28,
    color: colors.light.gold,
  },
  priceSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    textAlign: "right",
  },
  priceFeatures: { gap: 6 },
  feature: { flexDirection: "row-reverse", alignItems: "center", gap: 7 },
  featureText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
  },
  finalSummary: {
    backgroundColor: colors.light.goldLight,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  summaryTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.navy,
    textAlign: "right",
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryKey: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  summaryVal: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
  },
  finalPrice: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.navy,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.light.background,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
  },
  nextBtn: {
    backgroundColor: colors.light.navy,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#fff",
  },
});
