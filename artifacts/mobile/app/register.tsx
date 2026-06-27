import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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
import { VehicleType, VehicleBodyType, useApp } from "@/context/AppContext";

const DRIVER_TERMS = [
  {
    title: "أولاً: المستندات المطلوبة (إلزامي)",
    items: [
      "أصل وصورة البطاقة الشخصية (الذكية الإلكترونية) للسائق.",
      "صورة رخصة القيادة (درجة أولى أو ثانية سارية المفعول).",
      "صورة دفتر ملكية الديانة (الكرت) للتأكد من ملكية السيارة أو تفويض رسمي.",
      "صور واضحة للديانة من الأمام والخلف توضح رقم اللوحة ونوعها.",
    ],
  },
  {
    title: "ثانياً: الضمانة القانونية الحضورية",
    items: [
      "يلتزم السائق بتقديم سند ضمانة حضورية غرم وأداء معمد رسمياً من ضامن تاجر أو موظف حكومي.",
      "تُعمد الضمانة من عاقل الحارة وقسم الشرطة التابع للسائق أو الضامن.",
      "الضمانة تُغطي أي تلف أو نقص أو اختلاس أو تأخير غير مبرر للبضائع.",
    ],
  },
  {
    title: "ثالثاً: التزامات السائق داخل التطبيق",
    items: [
      "بمجرد قبول المشوار وتأكيد السعر، لا يحق المطالبة بمبالغ إضافية عند التحميل أو التنزيل.",
      "يلتزم السائق بتوفير غطاء كامل (طربال) لحماية البضائع طوال الطريق.",
      "يلتزم بالتقاط صور للحمولة قبل التحرك وعند التسليم لتحديد المسؤولية.",
      "في حال إلغاء الرحلة بعد قبولها بدون سبب قاهر، يحق للتطبيق فرض غرامة مالية أو تجميد الحساب.",
    ],
  },
  {
    title: "رابعاً: حماية الحمولة والتسليم",
    items: [
      "السائق مسؤول عن أمانة الحمولة من لحظة استلامها حتى تسليمها للمستلم.",
      "يمنع منعاً باتاً فتح أي طرد أو كرتون أو الاطلاع على محتويات أي شحنة.",
      "التأخير غير المبرر في التسليم يعرض السائق للمساءلة والغرامة المالية.",
    ],
  },
];

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { type } = useLocalSearchParams<{ type: "customer" | "driver" }>();
  const { register, allUsers } = useApp();
  const isDriver = type === "driver";
  const totalSteps = isDriver ? 3 : 1;

  const [step, setStep] = useState(1);

  // Step 1 — Personal Info
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [governorate, setGovernorate] = useState("");

  // Step 2 (driver) — Vehicle Info
  const [vehicleType, setVehicleType] = useState<VehicleType | null>(null);
  const [vehicleBodyType, setVehicleBodyType] = useState<VehicleBodyType | null>(null);
  const [licensePlate, setLicensePlate] = useState("");

  // Step 3 (driver) — Legal Terms
  const [termsAgreed, setTermsAgreed] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateStep1 = () => {
    if (!name.trim()) return "أدخل الاسم الكامل";
    if (!phone.trim() || phone.length < 9) return "أدخل رقم جوال صحيح";
    if (!email.trim() || !email.includes("@")) return "أدخل بريد إلكتروني صحيح";
    if (!password || password.length < 6) return "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
    if (!governorate) return "اختر المحافظة";
    if (allUsers.find((u) => u.phone === phone)) return "رقم الجوال مسجل مسبقاً. سجّل الدخول.";
    return null;
  };

  const validateStep2 = () => {
    if (!vehicleType) return "اختر نوع المركبة";
    if (!vehicleBodyType) return "اختر نوع الهيكل (مكشوفة / مغلقة)";
    if (!licensePlate.trim()) return "أدخل رقم اللوحة";
    return null;
  };

  const handleNext = async () => {
    setError("");
    if (step === 1) {
      if (!isDriver) {
        await handleSubmit();
        return;
      }
      const err = validateStep1();
      if (err) return setError(err);
      setStep(2);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (step === 2 && isDriver) {
      const err = validateStep2();
      if (err) return setError(err);
      setStep(3);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (step === 3 && isDriver) {
      if (!termsAgreed) return setError("يجب الموافقة على الشروط والضمانات للمتابعة");
      await handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const user = await register(
        {
          type: isDriver ? "driver" : "customer",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          governorate,
          vehicleType: isDriver ? (vehicleType ?? undefined) : undefined,
          vehicleBodyType: isDriver ? (vehicleBodyType ?? undefined) : undefined,
          licensePlate: isDriver ? licensePlate.trim() : undefined,
        },
        password
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (user.type === "driver") router.replace("/(driver-tabs)");
      else router.replace("/(tabs)");
    } catch {
      setError("حدث خطأ. حاول مجدداً.");
    } finally {
      setLoading(false);
    }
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
          <Text style={styles.headerTitle}>
            {isDriver ? "تسجيل وكيل / صاحب ديانة" : "حساب عميل جديد"}
          </Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Steps indicator */}
        {isDriver && (
          <View style={styles.steps}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <React.Fragment key={i}>
                <View style={[styles.stepDot, step > i && styles.stepDotActive]}>
                  {step > i + 1 ? (
                    <Feather name="check" size={12} color="#fff" />
                  ) : (
                    <Text style={[styles.stepNum, step === i + 1 && styles.stepNumActive]}>
                      {i + 1}
                    </Text>
                  )}
                </View>
                {i < totalSteps - 1 && (
                  <View style={[styles.stepLine, step > i + 1 && styles.stepLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>
        )}

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Step 1: البيانات الشخصية ── */}
          {step === 1 && (
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>البيانات الشخصية</Text>

              <View style={styles.field}>
                <View style={styles.fieldLabelRow}>
                  <View style={styles.lockHint}>
                    <Feather name="lock" size={11} color={colors.light.navy} />
                    <Text style={styles.lockHintText}>يُحفظ نهائياً</Text>
                  </View>
                  <Text style={styles.fieldLabel}>الاسم الكامل *</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="أدخل اسمك الكامل كما في الهوية"
                  value={name}
                  onChangeText={setName}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
                <Text style={styles.nameNote}>
                  ⚠️ الاسم لا يمكن تغييره بعد إنشاء الحساب. أدخله بدقة.
                </Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>رقم الجوال *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="77xxxxxxx"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>البريد الإلكتروني *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="example@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>كلمة المرور *</Text>
                <View style={styles.inputRow}>
                  <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                    <Feather name={showPw ? "eye-off" : "eye"} size={16} color={colors.light.mutedForeground} />
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.input, { flex: 1, borderWidth: 0, paddingHorizontal: 0 }]}
                    placeholder="6 أحرف على الأقل"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPw}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>المحافظة *</Text>
                <GovernorateSelector value={governorate} onChange={setGovernorate} placeholder="اختر محافظتك" />
              </View>

              {isDriver && (
                <View style={styles.driverNote}>
                  <Feather name="alert-circle" size={14} color={colors.light.gold} />
                  <Text style={styles.driverNoteText}>
                    يتطلب تفعيل الحساب حضوراً شخصياً في مكتبنا بصنعاء - شارع حدة لتقديم ضمانات تجارية رسمية.
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ── Step 2 (driver): بيانات المركبة ── */}
          {step === 2 && isDriver && (
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>بيانات الديانة</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>نوع المركبة *</Text>
                <VehicleTypeSelector value={vehicleType} onChange={setVehicleType} />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>هيكل الديانة *</Text>
                {[
                  { key: "open" as VehicleBodyType, label: "مكشوفة", desc: "مناسبة للمواد الثقيلة والأثاث", icon: "truck" },
                  { key: "closed" as VehicleBodyType, label: "مغلقة", desc: "مناسبة للبضاعة الحساسة والمنزلية", icon: "package" },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.optionCard, vehicleBodyType === item.key && styles.optionCardActive]}
                    onPress={() => { setVehicleBodyType(item.key); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.optionIcon}>
                      <Feather name={item.icon as any} size={18} color={vehicleBodyType === item.key ? "#fff" : colors.light.navy} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionTitle, vehicleBodyType === item.key && { color: "#fff" }]}>{item.label}</Text>
                      <Text style={[styles.optionDesc, vehicleBodyType === item.key && { color: "rgba(255,255,255,0.7)" }]}>{item.desc}</Text>
                    </View>
                    {vehicleBodyType === item.key && <Feather name="check-circle" size={18} color="#fff" />}
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>رقم اللوحة *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="أ ب 1234"
                  value={licensePlate}
                  onChangeText={setLicensePlate}
                  textAlign="right"
                  placeholderTextColor={colors.light.mutedForeground}
                />
              </View>

              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>✓ مزايا انضمامك لالبرق</Text>
                {[
                  "تصلك الطلبات من العملاء في منطقتك أولاً",
                  "أنت من تحدد السعر وتقبل أو ترفض الطلب",
                  "تواصل مباشر مع العميل عبر الدردشة",
                  "بناء سمعة وتقييم احترافي في المنصة",
                ].map((item, i) => (
                  <View key={i} style={styles.infoItem}>
                    <Feather name="check-circle" size={14} color={colors.light.gold} />
                    <Text style={styles.infoItemText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Step 3 (driver): الشروط القانونية ── */}
          {step === 3 && isDriver && (
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>الشروط والضمانات القانونية</Text>
              <Text style={styles.sectionSub}>
                اقرأ الشروط بعناية. لا يُفعَّل حسابك إلا بعد الحضور الشخصي وتقديم المستندات.
              </Text>

              {DRIVER_TERMS.map((section, si) => (
                <View key={si} style={styles.termsSection}>
                  <Text style={styles.termsSectionTitle}>{section.title}</Text>
                  {section.items.map((item, ii) => (
                    <View key={ii} style={styles.termsItem}>
                      <View style={styles.termsBullet} />
                      <Text style={styles.termsItemText}>{item}</Text>
                    </View>
                  ))}
                </View>
              ))}

              {/* Agreement checkbox */}
              <TouchableOpacity
                style={[styles.agreeRow, termsAgreed && styles.agreeRowActive]}
                onPress={() => {
                  setTermsAgreed(!termsAgreed);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.checkbox, termsAgreed && styles.checkboxActive]}>
                  {termsAgreed && <Feather name="check" size={14} color="#fff" />}
                </View>
                <Text style={styles.agreeText}>
                  أوافق على جميع الشروط والضمانات، وأتعهد بالحضور لمكتب البرق في صنعاء - شارع حدة لاستكمال التسجيل الرسمي.
                </Text>
              </TouchableOpacity>

              <View style={styles.warningBox}>
                <Feather name="shield" size={16} color={colors.light.navy} />
                <Text style={styles.warningText}>
                  هذه الشروط هي الحماية القانونية لك وللعملاء. الالتزام بها يضمن حقوق الجميع ويحفظ سمعتك المهنية.
                </Text>
              </View>
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={14} color="#991B1B" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom Button */}
        <View style={[styles.bottomBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, loading && styles.nextBtnDisabled]}
            onPress={handleNext}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>
              {loading
                ? "جاري الإنشاء..."
                : step < totalSteps
                ? "التالي"
                : step === 3
                ? "أوافق وأنشئ الحساب ✓"
                : "إنشاء الحساب"}
            </Text>
            <Feather
              name={step < totalSteps ? "arrow-left" : "check"}
              size={18}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14 },
  headerTitle: { flex: 1, fontFamily: "Cairo_700Bold", fontSize: 17, color: colors.light.foreground, textAlign: "center" },
  steps: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 40, marginBottom: 20 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.light.muted, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.light.border },
  stepDotActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.mutedForeground },
  stepNumActive: { color: "#fff" },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.light.border },
  stepLineActive: { backgroundColor: colors.light.navy },
  body: { paddingHorizontal: 20, gap: 14 },
  formSection: { gap: 14 },
  sectionTitle: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.light.foreground, textAlign: "right", marginBottom: 4 },
  sectionSub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "right", lineHeight: 20, marginTop: -8 },
  fieldLabelRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  field: { gap: 8 },
  fieldLabel: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
  lockHint: { flexDirection: "row-reverse", alignItems: "center", gap: 3, backgroundColor: colors.light.goldLight, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20, borderWidth: 1, borderColor: colors.light.gold },
  lockHintText: { fontFamily: "Cairo_600SemiBold", fontSize: 10, color: colors.light.navy },
  nameNote: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#B45309", textAlign: "right", lineHeight: 18 },
  input: { backgroundColor: colors.light.card, borderRadius: 14, borderWidth: 1.5, borderColor: colors.light.border, paddingHorizontal: 14, paddingVertical: 13, fontFamily: "Cairo_400Regular", fontSize: 15, color: colors.light.foreground },
  inputRow: { flexDirection: "row-reverse", alignItems: "center", backgroundColor: colors.light.card, borderRadius: 14, borderWidth: 1.5, borderColor: colors.light.border, paddingHorizontal: 14, gap: 10 },
  driverNote: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 8, backgroundColor: colors.light.goldLight, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.light.gold },
  driverNoteText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.navy, textAlign: "right", lineHeight: 20 },
  optionCard: { flexDirection: "row-reverse", alignItems: "center", gap: 12, backgroundColor: colors.light.card, borderRadius: 14, borderWidth: 1.5, borderColor: colors.light.border, padding: 14 },
  optionCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  optionIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.light.goldLight, alignItems: "center", justifyContent: "center" },
  optionTitle: { fontFamily: "Cairo_700Bold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
  optionDesc: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground, textAlign: "right", marginTop: 2 },
  infoCard: { backgroundColor: colors.light.navy, borderRadius: 16, padding: 18, gap: 12 },
  infoTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.gold, textAlign: "right" },
  infoItem: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  infoItemText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "rgba(255,255,255,0.9)", textAlign: "right", flex: 1, lineHeight: 20 },
  // Terms styles
  termsSection: { backgroundColor: colors.light.card, borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.light.border },
  termsSectionTitle: { fontFamily: "Cairo_700Bold", fontSize: 14, color: colors.light.navy, textAlign: "right" },
  termsItem: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 8 },
  termsBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.light.gold, marginTop: 8, flexShrink: 0 },
  termsItemText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.foreground, textAlign: "right", lineHeight: 20 },
  // Agree checkbox
  agreeRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: colors.light.muted,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.light.border,
  },
  agreeRowActive: {
    backgroundColor: "#D1FAE5",
    borderColor: "#10B981",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.light.border,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  checkboxActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
  agreeText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.foreground, textAlign: "right", lineHeight: 20 },
  warningBox: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  warningText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.navy, textAlign: "right", lineHeight: 20 },
  errorBox: { flexDirection: "row-reverse", alignItems: "center", gap: 8, backgroundColor: "#FEE2E2", padding: 12, borderRadius: 10 },
  errorText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "#991B1B", flex: 1, textAlign: "right", lineHeight: 20 },
  bottomBar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.light.border, backgroundColor: colors.light.background },
  nextBtn: { backgroundColor: colors.light.navy, borderRadius: 14, paddingVertical: 17, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8 },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { fontFamily: "Cairo_700Bold", fontSize: 17, color: "#fff" },
});
