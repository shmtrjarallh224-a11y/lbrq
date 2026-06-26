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
import { VehicleTypeSelector } from "@/components/VehicleTypeSelector";
import { VehicleType, useApp } from "@/context/AppContext";

const COMMISSION = 0.06;

export default function BookTransportScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment } = useApp();

  const [step, setStep] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType | null>(null);
  const [cargo, setCargo] = useState("");
  const [notes, setNotes] = useState("");

  const canNext1 = !!from && !!to && from !== to;
  const canNext2 = !!vehicleType;
  const canSubmit = !!cargo;

  const handleSubmit = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = "s" + Date.now();
    const trackingCode = "WS-2024-" + Math.floor(10000 + Math.random() * 90000);

    addShipment({
      id,
      trackingCode,
      type: "transport",
      from,
      to,
      status: "bidding",
      createdAt: new Date().toISOString().split("T")[0],
      vehicleType: vehicleType!,
      cargoDescription: cargo,
      timeline: [
        { status: "pending", label: "تم استلام الطلب", time: "الآن", completed: true, current: false },
        { status: "bidding", label: "عروض السائقين", time: "الآن", completed: false, current: true },
        { status: "confirmed", label: "تم تأكيد السائق", time: "", completed: false, current: false },
        { status: "in_transit", label: "قيد الشحن", time: "", completed: false, current: false },
        { status: "arriving", label: "قيد الوصول", time: "", completed: false, current: false },
        { status: "delivered", label: "تم التسليم", time: "", completed: false, current: false },
      ],
      bids: [
        {
          id: "nb1",
          driverName: "أحمد حسن القرشي",
          vehicleType: vehicleType!,
          rating: 4.7,
          tripsCount: 95,
          price: Math.floor(60000 + Math.random() * 40000),
          estimatedHours: Math.floor(10 + Math.random() * 15),
          verified: true,
          phone: "777000111",
          region: from,
        },
        {
          id: "nb2",
          driverName: "سالم عبدالله المطري",
          vehicleType: vehicleType!,
          rating: 4.5,
          tripsCount: 67,
          price: Math.floor(55000 + Math.random() * 40000),
          estimatedHours: Math.floor(10 + Math.random() * 15),
          verified: true,
          phone: "711222333",
          region: from,
        },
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
          <Text style={styles.headerTitle}>نقلة كاملة</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Steps Indicator */}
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
          contentContainerStyle={[
            styles.body,
            { paddingBottom: insets.bottom + 120 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>من أين وإلى أين؟</Text>
              <Text style={styles.stepSub}>حدد نقطة التحميل والتسليم</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>مكان التحميل</Text>
                <GovernorateSelector
                  value={from}
                  onChange={setFrom}
                  placeholder="اختر محافظة التحميل"
                  excludeValue={to}
                />
              </View>

              <View style={styles.swapRow}>
                <View style={styles.swapLine} />
                <TouchableOpacity
                  style={styles.swapBtn}
                  onPress={() => {
                    const tmp = from;
                    setFrom(to);
                    setTo(tmp);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Feather name="repeat" size={16} color={colors.light.navy} />
                </TouchableOpacity>
                <View style={styles.swapLine} />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>مكان التسليم</Text>
                <GovernorateSelector
                  value={to}
                  onChange={setTo}
                  placeholder="اختر محافظة التسليم"
                  excludeValue={from}
                />
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>نوع المركبة</Text>
              <Text style={styles.stepSub}>اختر المركبة المناسبة لحمولتك</Text>
              <VehicleTypeSelector value={vehicleType} onChange={setVehicleType} />
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>تفاصيل البضاعة</Text>
              <Text style={styles.stepSub}>وصف البضاعة يساعد السائقين على تقديم عروض دقيقة</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>وصف البضاعة *</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="مثال: حديد للبناء - 15 طن"
                  value={cargo}
                  onChangeText={setCargo}
                  multiline
                  numberOfLines={3}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>ملاحظات (اختياري)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="أي ملاحظات إضافية..."
                  value={notes}
                  onChangeText={setNotes}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              {/* Summary */}
              <View style={styles.summary}>
                <Text style={styles.summaryTitle}>ملخص الطلب</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{from}</Text>
                  <Text style={styles.summaryKey}>التحميل</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{to}</Text>
                  <Text style={styles.summaryKey}>التسليم</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>
                    {vehicleType === "trailer" ? "قاطرة" : vehicleType === "large_truck" ? "شاحنة كبيرة" : vehicleType === "medium_truck" ? "شاحنة متوسطة" : "ديانة"}
                  </Text>
                  <Text style={styles.summaryKey}>المركبة</Text>
                </View>
                <View style={styles.commissionNote}>
                  <Feather name="info" size={13} color={colors.light.mutedForeground} />
                  <Text style={styles.commissionText}>
                    عمولة واصِل 6% تُخصم تلقائياً من قيمة الرحلة
                  </Text>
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
              (step === 1 && !canNext1) ||
              (step === 2 && !canNext2) ||
              (step === 3 && !canSubmit)
                ? styles.nextBtnDisabled
                : {},
            ]}
            onPress={() => {
              if (step === 3) {
                handleSubmit();
              } else {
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
              {step === 3 ? "إرسال الطلب وانتظار عروض السائقين" : "التالي"}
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
    gap: 0,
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
  stepNum: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  stepNumActive: {
    color: "#fff",
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.light.border,
  },
  stepLineActive: {
    backgroundColor: colors.light.navy,
  },
  body: {
    paddingHorizontal: 20,
    gap: 16,
  },
  stepContent: {
    gap: 16,
  },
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
  textarea: {
    minHeight: 90,
    paddingTop: 12,
  },
  swapRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    marginVertical: -4,
  },
  swapLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.light.border,
  },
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
  summary: {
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
  commissionNote: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  commissionText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    flex: 1,
    lineHeight: 18,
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
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#fff",
  },
});
