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
import {
  ParcelSize,
  PickupLocation,
  PARCEL_SIZE_LABELS,
  useApp,
} from "@/context/AppContext";

const PARCEL_SIZES: { key: ParcelSize; icon: string; desc: string }[] = [
  { key: "documents",     icon: "file-text", desc: "رسائل، أوراق رسمية، وثائق" },
  { key: "small_carton",  icon: "package",   desc: "كرتون صغير حتى 5 كغ" },
  { key: "medium_carton", icon: "box",       desc: "كرتون متوسط 5–15 كغ" },
  { key: "large_carton",  icon: "archive",   desc: "كرتون كبير أكثر من 15 كغ" },
  { key: "goods",         icon: "shopping-bag", desc: "بضائع متنوعة أو حمولة كبيرة" },
];

export default function SendParcelScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment, currentUser } = useApp();

  const [step, setStep] = useState(1);
  const [pickupLocation, setPickupLocation] = useState<PickupLocation | null>(null);
  const [pickupAddress, setPickupAddress] = useState("");
  const [to, setTo] = useState("");
  const [toCity, setToCity] = useState("");
  const [parcelSize, setParcelSize] = useState<ParcelSize | null>(null);
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");

  const canNext1 = !!pickupLocation && !!to;
  const canNext2 = !!parcelSize && !!description;
  const canSubmit = !!recipientName.trim() && !!recipientPhone.trim() && recipientPhone.length >= 9;

  const handleSubmit = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = "s" + Date.now();
    const trackingCode = "BR-2024-" + Math.floor(10000 + Math.random() * 90000);

    addShipment({
      id,
      trackingCode,
      type: "parcel",
      from: "أمانة العاصمة",
      to,
      status: "pending_driver",
      createdAt: new Date().toISOString().split("T")[0],
      customerId: currentUser?.id ?? "",
      pickupLocation: pickupLocation!,
      pickupAddress: pickupLocation === "manual" ? pickupAddress : "مكتب البرق - شارع حدة",
      parcelSize: parcelSize!,
      cargoDescription: description,
      weight: weight ? parseFloat(weight) : undefined,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      timeline: [
        { status: "pending_driver",  label: "تم تسجيل الطرد",              time: "الآن", completed: true,  current: false },
        { status: "driver_accepted", label: "قبل مكتب البرق الطرد",         time: "",    completed: false, current: true  },
        { status: "price_pending",   label: "إرسال التسعيرة",               time: "",    completed: false, current: false },
        { status: "payment_pending", label: "في انتظار الدفع",              time: "",    completed: false, current: false },
        { status: "confirmed",       label: "تأكيد الطلب",                  time: "",    completed: false, current: false },
        { status: "packed",          label: "تم التعبئة في المكتب",         time: "",    completed: false, current: false },
        { status: "in_transit",      label: "بدأ الشحن",                    time: "",    completed: false, current: false },
        { status: "arriving",        label: "تم الاستلام في مكتب الوكيل",  time: "",    completed: false, current: false },
        { status: "delivered",       label: "تم التسليم للمستلم",           time: "",    completed: false, current: false },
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
                  <Text style={[styles.stepNum, step === s && styles.stepNumActive]}>{s}</Text>
                )}
              </View>
              {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
            </React.Fragment>
          ))}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Step 1: موقع الاستلام + المحافظة ── */}
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>موقع الاستلام والوجهة</Text>
              <Text style={styles.stepSub}>حدد من أين نستلم طردك وأين يذهب</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>موقع التسليم لنا *</Text>
                <TouchableOpacity
                  style={[styles.optionCard, pickupLocation === "hada_office" && styles.optionCardActive]}
                  onPress={() => { setPickupLocation("hada_office"); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionIcon}>
                    <Feather name="map-pin" size={20} color={pickupLocation === "hada_office" ? "#fff" : colors.light.navy} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionTitle, pickupLocation === "hada_office" && styles.optionTitleActive]}>
                      مكتب البرق (حدة)
                    </Text>
                    <Text style={[styles.optionDesc, pickupLocation === "hada_office" && { color: "rgba(255,255,255,0.75)" }]}>
                      تحضر بنفسك لمكتبنا في شارع حدة — صنعاء
                    </Text>
                  </View>
                  {pickupLocation === "hada_office" && (
                    <Feather name="check-circle" size={18} color="#fff" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.optionCard, pickupLocation === "manual" && styles.optionCardActive]}
                  onPress={() => { setPickupLocation("manual"); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionIcon}>
                    <Feather name="home" size={20} color={pickupLocation === "manual" ? "#fff" : colors.light.navy} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionTitle, pickupLocation === "manual" && styles.optionTitleActive]}>
                      استلام من موقعك
                    </Text>
                    <Text style={[styles.optionDesc, pickupLocation === "manual" && { color: "rgba(255,255,255,0.75)" }]}>
                      نرسل لك مندوباً لاستلام الطرد من عنوانك
                    </Text>
                  </View>
                  {pickupLocation === "manual" && (
                    <Feather name="check-circle" size={18} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>

              {pickupLocation === "manual" && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>عنوانك التفصيلي *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="مثال: شارع حدة، برج الأمل، الدور الثالث"
                    value={pickupAddress}
                    onChangeText={setPickupAddress}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>
              )}

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>المحافظة المستهدفة *</Text>
                <GovernorateSelector
                  value={to}
                  onChange={setTo}
                  placeholder="اختر محافظة الاستلام"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>المدينة أو المنطقة (اختياري)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: مديرية المنصورة، عدن"
                  value={toCity}
                  onChangeText={setToCity}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>
            </View>
          )}

          {/* ── Step 2: حجم الطرد + الوزن + المحتوى ── */}
          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>تفاصيل الطرد</Text>
              <Text style={styles.stepSub}>يساعد الحجم والوزن في تحديد أفضل سعر لك</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>نوع / حجم الطرد *</Text>
                {PARCEL_SIZES.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.optionCard, parcelSize === item.key && styles.optionCardActive]}
                    onPress={() => { setParcelSize(item.key); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.optionIcon}>
                      <Feather name={item.icon as any} size={20} color={parcelSize === item.key ? "#fff" : colors.light.navy} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionTitle, parcelSize === item.key && styles.optionTitleActive]}>
                        {PARCEL_SIZE_LABELS[item.key]}
                      </Text>
                      <Text style={[styles.optionDesc, parcelSize === item.key && { color: "rgba(255,255,255,0.75)" }]}>
                        {item.desc}
                      </Text>
                    </View>
                    {parcelSize === item.key && (
                      <Feather name="check-circle" size={18} color="#fff" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>الوزن التقريبي (كغ)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: 2.5"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>وصف محتوى الطرد *</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="مثال: ملابس وأحذية، إلكترونيات، كتب..."
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.infoBox}>
                <Feather name="shield" size={14} color={colors.light.gold} />
                <Text style={styles.infoText}>
                  جميع الطرود تُغلف بلاصق البرق الأمني ومضمونة 100%
                </Text>
              </View>
            </View>
          )}

          {/* ── Step 3: بيانات المستلم + ملخص ── */}
          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>بيانات المستلم</Text>
              <Text style={styles.stepSub}>نتواصل مع المستلم عند وصول الطرد</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>اسم المستلم الكامل *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="اسم الشخص الذي سيستلم الطرد"
                  value={recipientName}
                  onChangeText={setRecipientName}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>رقم جوال المستلم *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="77xxxxxxx"
                  value={recipientPhone}
                  onChangeText={setRecipientPhone}
                  keyboardType="phone-pad"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              {/* ملخص الطلب */}
              <View style={styles.finalSummary}>
                <Text style={styles.summaryTitle}>ملخص الطلب</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>
                    {pickupLocation === "hada_office" ? "مكتب البرق - حدة" : "استلام يدوي"}
                  </Text>
                  <Text style={styles.summaryKey}>الاستلام</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{to}{toCity ? ` — ${toCity}` : ""}</Text>
                  <Text style={styles.summaryKey}>الوجهة</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryVal}>{parcelSize ? PARCEL_SIZE_LABELS[parcelSize] : ""}</Text>
                  <Text style={styles.summaryKey}>حجم الطرد</Text>
                </View>
                {weight ? (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal}>{weight} كغ</Text>
                    <Text style={styles.summaryKey}>الوزن</Text>
                  </View>
                ) : null}
                <View style={[styles.summaryRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                  <Text style={styles.summaryVal}>{description}</Text>
                  <Text style={styles.summaryKey}>المحتوى</Text>
                </View>
              </View>

              <View style={styles.pendingNote}>
                <Feather name="clock" size={13} color={colors.light.navy} />
                <Text style={styles.pendingNoteText}>
                  بعد إرسال الطلب، يراجعه مكتب البرق ويرسل لك التسعيرة. أنت توافق ثم تدفع إلكترونياً.
                </Text>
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
              {step === 3 ? "إرسال الطلب وانتظار التسعيرة" : "التالي"}
            </Text>
            <Feather name={step === 3 ? "send" : "arrow-left"} size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14 },
  headerTitle: { flex: 1, fontFamily: "Cairo_700Bold", fontSize: 18, color: colors.light.foreground, textAlign: "center" },
  steps: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 40, marginBottom: 20 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.light.muted, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.light.border },
  stepDotActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.mutedForeground },
  stepNumActive: { color: "#fff" },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.light.border },
  stepLineActive: { backgroundColor: colors.light.navy },
  body: { paddingHorizontal: 20, gap: 16 },
  stepContent: { gap: 16 },
  stepTitle: { fontFamily: "Cairo_700Bold", fontSize: 22, color: colors.light.foreground, textAlign: "right" },
  stepSub: { fontFamily: "Cairo_400Regular", fontSize: 14, color: colors.light.mutedForeground, textAlign: "right", lineHeight: 22, marginTop: -8 },
  field: { gap: 10 },
  fieldLabel: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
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
  optionCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    padding: 14,
  },
  optionCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  optionIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.light.goldLight, alignItems: "center", justifyContent: "center" },
  optionTitle: { fontFamily: "Cairo_700Bold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
  optionTitleActive: { color: "#fff" },
  optionDesc: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground, textAlign: "right", marginTop: 2 },
  infoBox: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: colors.light.goldLight,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  infoText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.navy, textAlign: "right", lineHeight: 20 },
  finalSummary: { backgroundColor: colors.light.goldLight, borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.light.gold },
  summaryTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy, textAlign: "right", marginBottom: 4 },
  summaryRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(232,160,32,0.3)",
  },
  summaryKey: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground },
  summaryVal: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.foreground, flex: 1, textAlign: "right" },
  pendingNote: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 8, backgroundColor: colors.light.muted, padding: 12, borderRadius: 10 },
  pendingNoteText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground, textAlign: "right", lineHeight: 20 },
  bottomBar: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: colors.light.background, borderTopWidth: 1, borderTopColor: colors.light.border },
  nextBtn: { backgroundColor: colors.light.navy, borderRadius: 14, paddingVertical: 16, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
});
