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
import { MapPickerModal, MapLocation } from "@/components/MapPickerModal";
import {
  CargoType,
  VehicleBodyType,
  CARGO_TYPE_LABELS,
  useApp,
} from "@/context/AppContext";

// ─── Constants ────────────────────────────────────────────────────────────────

const CARGO_TYPES: { key: CargoType; icon: string }[] = [
  { key: "furniture",          icon: "home" },
  { key: "commercial",         icon: "shopping-bag" },
  { key: "building_materials", icon: "layers" },
  { key: "other",              icon: "package" },
];

const VEHICLE_BODY_TYPES: { key: VehicleBodyType; label: string; desc: string; icon: string }[] = [
  { key: "open",   label: "ديانة مكشوفة",  desc: "مناسبة للأثاث والبضاعة الثقيلة", icon: "truck" },
  { key: "closed", label: "ديانة مغلقة",   desc: "مناسبة للبضاعة الحساسة والأجهزة", icon: "package" },
];

// ─── Location Card ────────────────────────────────────────────────────────────

function LocationCard({
  location,
  label,
  dotColor,
  onPress,
}: {
  location: MapLocation | null;
  label: string;
  dotColor: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.locCard}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.locDot, { backgroundColor: dotColor }]} />
      <View style={styles.locBody}>
        <Text style={styles.locLabel}>{label}</Text>
        {location ? (
          <>
            <Text style={styles.locAddr} numberOfLines={2}>
              {location.shortAddress}
            </Text>
            {location.governorate ? (
              <View style={styles.locGovRow}>
                <Feather name="map-pin" size={11} color={dotColor} />
                <Text style={[styles.locGov, { color: dotColor }]}>
                  {location.governorate}
                  {location.city && location.city !== location.governorate
                    ? " · " + location.city
                    : ""}
                </Text>
              </View>
            ) : null}
          </>
        ) : (
          <Text style={styles.locEmpty}>اضغط لتحديد الموقع على الخريطة</Text>
        )}
      </View>
      <View style={[styles.locAction, location ? styles.locActionEdit : styles.locActionAdd]}>
        <Feather
          name={location ? "edit-2" : "plus"}
          size={15}
          color={location ? colors.light.navy : "#fff"}
        />
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function BookTransportScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment, currentUser } = useApp();

  const [step, setStep] = useState(1);

  // Step 1 - Locations
  const [fromLocation, setFromLocation] = useState<MapLocation | null>(null);
  const [toLocation, setToLocation] = useState<MapLocation | null>(null);
  const [showFromMap, setShowFromMap] = useState(false);
  const [showToMap, setShowToMap] = useState(false);

  // Step 2 - Cargo
  const [cargoType, setCargoType] = useState<CargoType | null>(null);
  const [vehicleBodyType, setVehicleBodyType] = useState<VehicleBodyType | null>(null);
  const [weight, setWeight] = useState("");

  // Step 3 - Notes
  const [notes, setNotes] = useState("");

  const canNext1 = !!fromLocation && !!toLocation;
  const canNext2 = !!cargoType && !!vehicleBodyType;

  const handleSubmit = () => {
    if (!fromLocation || !toLocation) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = "s" + Date.now();
    const trackingCode = "BR-2024-" + Math.floor(10000 + Math.random() * 90000);

    const fromLabel = fromLocation.governorate || fromLocation.city || fromLocation.shortAddress;
    const toLabel = toLocation.governorate || toLocation.city || toLocation.shortAddress;

    addShipment({
      id,
      trackingCode,
      type: "transport",
      from: fromLabel,
      to: toLabel,
      status: "pending_driver",
      createdAt: new Date().toISOString().split("T")[0],
      customerId: currentUser?.id ?? "",
      vehicleType: "pickup",
      vehicleBodyType: vehicleBodyType!,
      cargoType: cargoType!,
      cargoDescription: CARGO_TYPE_LABELS[cargoType!] + (notes ? " — " + notes : ""),
      weight: weight ? parseFloat(weight) : undefined,
      pickupAddress: fromLocation.shortAddress,
      bids: [],
      timeline: [
        { status: "pending_driver",       label: "تم استلام الطلب",       time: "الآن", completed: true,  current: false },
        { status: "driver_accepted",      label: "قبل الوكيل الطلب",      time: "",     completed: false, current: true  },
        { status: "price_pending",        label: "إرسال عرض السعر",        time: "",     completed: false, current: false },
        { status: "payment_pending",      label: "في انتظار الدفع",        time: "",     completed: false, current: false },
        { status: "confirmed",            label: "تأكيد الاتفاق",          time: "",     completed: false, current: false },
        { status: "in_transit",           label: "تحركت الديانة",           time: "",     completed: false, current: false },
        { status: "approaching",          label: "السائق اقترب",            time: "",     completed: false, current: false },
        { status: "arriving",             label: "وصل السائق للتحميل",      time: "",     completed: false, current: false },
        { status: "loaded",               label: "تم التحميل",              time: "",     completed: false, current: false },
        { status: "on_the_way",           label: "في الطريق للوجهة",        time: "",     completed: false, current: false },
        { status: "destination_reached",  label: "وصلت للوجهة",             time: "",     completed: false, current: false },
        { status: "delivered",            label: "تم التسليم",              time: "",     completed: false, current: false },
      ],
    });

    router.replace("/(tabs)/orders");
  };

  const STEP_LABELS = ["المواقع", "الحمولة", "الإرسال"];

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
          {/* ── Header ── */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : router.back())}>
              <Feather name="arrow-right" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>حجز ديانة ونقليات</Text>
            <View style={{ width: 22 }} />
          </View>

          {/* ── Step Bar ── */}
          <View style={styles.stepBar}>
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <View style={styles.stepItem}>
                  <View style={[
                    styles.stepDot,
                    step >= s && styles.stepDotActive,
                    step > s && styles.stepDotDone,
                  ]}>
                    {step > s ? (
                      <Feather name="check" size={12} color="#fff" />
                    ) : (
                      <Text style={[styles.stepNum, step === s && styles.stepNumActive]}>{s}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepLabel, step === s && styles.stepLabelActive]}>
                    {STEP_LABELS[s - 1]}
                  </Text>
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
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >

            {/* ── Step 1: المواقع ── */}
            {step === 1 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>مكان التحميل والوجهة</Text>
                <Text style={styles.stepSub}>
                  حدد مواقع التحميل والتسليم بدقة على الخريطة
                </Text>

                <View style={styles.routeCard}>
                  <LocationCard
                    location={fromLocation}
                    label="موقع التحميل"
                    dotColor={colors.light.gold}
                    onPress={() => setShowFromMap(true)}
                  />
                  <View style={styles.routeDivider}>
                    <View style={styles.routeLineH} />
                    <TouchableOpacity
                      style={styles.swapBtn}
                      onPress={() => {
                        const tmp = fromLocation;
                        setFromLocation(toLocation);
                        setToLocation(tmp);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                    >
                      <Feather name="repeat" size={16} color={colors.light.navy} />
                    </TouchableOpacity>
                    <View style={styles.routeLineH} />
                  </View>
                  <LocationCard
                    location={toLocation}
                    label="الوجهة النهائية"
                    dotColor="#10B981"
                    onPress={() => setShowToMap(true)}
                  />
                </View>

                {fromLocation && toLocation && (
                  <View style={styles.locationsSummary}>
                    <Feather name="check-circle" size={16} color="#10B981" />
                    <Text style={styles.locationsSummaryText}>
                      تم تحديد موقع التحميل والوجهة بنجاح ✓
                    </Text>
                  </View>
                )}

                <View style={styles.infoBox}>
                  <Feather name="info" size={14} color={colors.light.gold} />
                  <Text style={styles.infoText}>
                    بعد إرسال طلبك، يتنافس السائقون لتقديم أفضل سعر. أنت من يختار العرض المناسب.
                  </Text>
                </View>
              </View>
            )}

            {/* ── Step 2: نوع الحمولة والمركبة ── */}
            {step === 2 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>نوع الحمولة والمركبة</Text>
                <Text style={styles.stepSub}>يساعد السائق على تقديم سعر دقيق</Text>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>نوع الحمولة *</Text>
                  <View style={styles.grid2}>
                    {CARGO_TYPES.map((item) => (
                      <TouchableOpacity
                        key={item.key}
                        style={[styles.gridCard, cargoType === item.key && styles.gridCardActive]}
                        onPress={() => { setCargoType(item.key); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                        activeOpacity={0.8}
                      >
                        <Feather
                          name={item.icon as any}
                          size={24}
                          color={cargoType === item.key ? "#fff" : colors.light.navy}
                        />
                        <Text style={[styles.gridCardText, cargoType === item.key && styles.gridCardTextActive]}>
                          {CARGO_TYPE_LABELS[item.key]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>الوزن التقريبي للحمولة (كغ)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="مثال: 500"
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="decimal-pad"
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>نوع الديانة *</Text>
                  {VEHICLE_BODY_TYPES.map((item) => (
                    <TouchableOpacity
                      key={item.key}
                      style={[styles.optionCard, vehicleBodyType === item.key && styles.optionCardActive]}
                      onPress={() => { setVehicleBodyType(item.key); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                      activeOpacity={0.8}
                    >
                      <View style={styles.optionIcon}>
                        <Feather
                          name={item.icon as any}
                          size={20}
                          color={vehicleBodyType === item.key ? "#fff" : colors.light.navy}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.optionTitle, vehicleBodyType === item.key && styles.optionTitleActive]}>
                          {item.label}
                        </Text>
                        <Text style={[styles.optionDesc, vehicleBodyType === item.key && { color: "rgba(255,255,255,0.75)" }]}>
                          {item.desc}
                        </Text>
                      </View>
                      {vehicleBodyType === item.key && (
                        <Feather name="check-circle" size={18} color="#fff" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* ── Step 3: ملاحظات + ملخص ── */}
            {step === 3 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>ملاحظات وملخص الطلب</Text>
                <Text style={styles.stepSub}>أضف أي تفاصيل تساعد السائق</Text>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>ملاحظات (اختياري)</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="مثال: الكمية، متطلبات خاصة، احتياج للتلفيف..."
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={3}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                    textAlignVertical="top"
                  />
                </View>

                {/* Summary */}
                <View style={styles.summary}>
                  <Text style={styles.summaryTitle}>ملخص الطلب</Text>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal} numberOfLines={2}>
                      {fromLocation?.shortAddress ?? "—"}
                    </Text>
                    <Text style={styles.summaryKey}>موقع التحميل</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal} numberOfLines={2}>
                      {toLocation?.shortAddress ?? "—"}
                    </Text>
                    <Text style={styles.summaryKey}>الوجهة</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal}>{cargoType ? CARGO_TYPE_LABELS[cargoType] : "—"}</Text>
                    <Text style={styles.summaryKey}>الحمولة</Text>
                  </View>
                  {weight ? (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryVal}>{weight} كغ</Text>
                      <Text style={styles.summaryKey}>الوزن</Text>
                    </View>
                  ) : null}
                  <View style={[styles.summaryRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                    <Text style={styles.summaryVal}>
                      {vehicleBodyType === "open" ? "مكشوفة" : "مغلقة"}
                    </Text>
                    <Text style={styles.summaryKey}>نوع الديانة</Text>
                  </View>
                </View>

                <View style={styles.flowNote}>
                  <Feather name="zap" size={13} color={colors.light.gold} />
                  <Text style={styles.flowNoteText}>
                    بعد إرسال الطلب، يتنافس السائقون والوكلاء على تقديم أفضل سعر. أنت من يختار، ثم تدفع إلكترونياً.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* ── Bottom Button ── */}
          <View style={[styles.bottomBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
            <TouchableOpacity
              style={[
                styles.nextBtn,
                ((step === 1 && !canNext1) || (step === 2 && !canNext2)) && styles.nextBtnDisabled,
              ]}
              onPress={() => {
                if (step === 3) handleSubmit();
                else { setStep(step + 1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }
              }}
              disabled={(step === 1 && !canNext1) || (step === 2 && !canNext2)}
              activeOpacity={0.8}
            >
              <Text style={styles.nextBtnText}>
                {step === 3 ? "طلب عروض الأسعار 🚛" : "التالي"}
              </Text>
              <Feather name={step === 3 ? "send" : "arrow-left"} size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Map Modals */}
      <MapPickerModal
        visible={showFromMap}
        title="موقع التحميل"
        onClose={() => setShowFromMap(false)}
        onConfirm={(loc) => {
          setFromLocation(loc);
          setShowFromMap(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }}
        initialLocation={fromLocation ?? undefined}
      />
      <MapPickerModal
        visible={showToMap}
        title="الوجهة النهائية"
        onClose={() => setShowToMap(false)}
        onConfirm={(loc) => {
          setToLocation(loc);
          setShowToMap(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }}
        initialLocation={toLocation ?? undefined}
      />
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 14,
  },
  headerTitle: {
    flex: 1, fontFamily: "Cairo_700Bold", fontSize: 18,
    color: colors.light.foreground, textAlign: "center",
  },

  // Step bar
  stepBar: {
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 24, paddingBottom: 16,
  },
  stepItem: { alignItems: "center", gap: 4 },
  stepDot: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: colors.light.border,
  },
  stepDotActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  stepDotDone: { backgroundColor: "#10B981", borderColor: "#10B981" },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.mutedForeground },
  stepNumActive: { color: "#fff" },
  stepLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 10,
    color: colors.light.mutedForeground,
  },
  stepLabelActive: { color: colors.light.navy, fontFamily: "Cairo_600SemiBold" },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.light.border, marginBottom: 14 },
  stepLineActive: { backgroundColor: "#10B981" },

  body: { paddingHorizontal: 20, gap: 16 },
  stepContent: { gap: 16 },
  stepTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 20,
    color: colors.light.foreground, textAlign: "right",
  },
  stepSub: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground, textAlign: "right",
    lineHeight: 20, marginTop: -8,
  },

  // Location card
  routeCard: {
    backgroundColor: colors.light.card,
    borderRadius: 18, borderWidth: 1,
    borderColor: colors.light.border, overflow: "hidden",
  },
  locCard: {
    flexDirection: "row-reverse", alignItems: "flex-start",
    gap: 12, padding: 16,
  },
  locDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, flexShrink: 0 },
  locBody: { flex: 1, gap: 4 },
  locLabel: {
    fontFamily: "Cairo_600SemiBold", fontSize: 11,
    color: colors.light.mutedForeground, textAlign: "right",
  },
  locAddr: {
    fontFamily: "Cairo_700Bold", fontSize: 13,
    color: colors.light.foreground, textAlign: "right", lineHeight: 20,
  },
  locEmpty: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground, textAlign: "right",
  },
  locGovRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  locGov: { fontFamily: "Cairo_400Regular", fontSize: 11 },
  locAction: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  locActionAdd: { backgroundColor: colors.light.navy },
  locActionEdit: { backgroundColor: colors.light.muted, borderWidth: 1, borderColor: colors.light.border },

  routeDivider: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, gap: 12,
    borderTopWidth: 1, borderBottomWidth: 1,
    borderColor: colors.light.border,
    paddingVertical: 8,
  },
  routeLineH: { flex: 1, height: 1, backgroundColor: colors.light.border },
  swapBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.light.gold,
  },

  locationsSummary: {
    flexDirection: "row-reverse", alignItems: "center",
    gap: 8, backgroundColor: "#ECFDF5",
    borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: "#A7F3D0",
  },
  locationsSummaryText: {
    fontFamily: "Cairo_600SemiBold", fontSize: 13,
    color: "#065F46",
  },

  infoBox: {
    flexDirection: "row-reverse", alignItems: "flex-start",
    gap: 8, backgroundColor: colors.light.goldLight,
    borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: colors.light.gold,
  },
  infoText: {
    flex: 1, fontFamily: "Cairo_400Regular", fontSize: 12,
    color: colors.light.navy, textAlign: "right", lineHeight: 20,
  },

  // Fields
  field: { gap: 10 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold", fontSize: 14,
    color: colors.light.foreground, textAlign: "right",
  },
  input: {
    backgroundColor: colors.light.card, borderRadius: colors.radius,
    borderWidth: 1, borderColor: colors.light.border,
    paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: "Cairo_400Regular", fontSize: 15,
    color: colors.light.foreground,
  },
  textarea: { minHeight: 90, paddingTop: 12 },

  grid2: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  gridCard: {
    width: "47%", backgroundColor: colors.light.card,
    borderRadius: 14, borderWidth: 1.5, borderColor: colors.light.border,
    padding: 14, alignItems: "center", gap: 8,
  },
  gridCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  gridCardText: {
    fontFamily: "Cairo_600SemiBold", fontSize: 12,
    color: colors.light.foreground, textAlign: "center",
  },
  gridCardTextActive: { color: "#fff" },

  optionCard: {
    flexDirection: "row-reverse", alignItems: "center",
    gap: 12, backgroundColor: colors.light.card,
    borderRadius: 14, borderWidth: 1.5,
    borderColor: colors.light.border, padding: 14,
    marginBottom: 8,
  },
  optionCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  optionIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
  },
  optionTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 14,
    color: colors.light.foreground, textAlign: "right",
  },
  optionTitleActive: { color: "#fff" },
  optionDesc: {
    fontFamily: "Cairo_400Regular", fontSize: 12,
    color: colors.light.mutedForeground, textAlign: "right", marginTop: 2,
  },

  // Summary
  summary: {
    backgroundColor: colors.light.goldLight, borderRadius: 14,
    padding: 16, gap: 10,
    borderWidth: 1, borderColor: colors.light.gold,
  },
  summaryTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 15,
    color: colors.light.navy, textAlign: "right", marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row-reverse", justifyContent: "space-between",
    alignItems: "flex-start", paddingBottom: 8,
    borderBottomWidth: 1, borderBottomColor: "rgba(232,160,32,0.3)",
    gap: 8,
  },
  summaryKey: {
    fontFamily: "Cairo_400Regular", fontSize: 12,
    color: colors.light.mutedForeground, flexShrink: 0,
  },
  summaryVal: {
    fontFamily: "Cairo_600SemiBold", fontSize: 13,
    color: colors.light.foreground, flex: 1, textAlign: "right",
  },

  flowNote: {
    flexDirection: "row-reverse", alignItems: "flex-start",
    gap: 8, backgroundColor: colors.light.goldLight,
    padding: 12, borderRadius: 10,
    borderWidth: 1, borderColor: colors.light.gold,
  },
  flowNoteText: {
    flex: 1, fontFamily: "Cairo_400Regular", fontSize: 12,
    color: colors.light.navy, textAlign: "right", lineHeight: 20,
  },

  // Bottom bar
  bottomBar: {
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: colors.light.background,
    borderTopWidth: 1, borderTopColor: colors.light.border,
  },
  nextBtn: {
    backgroundColor: colors.light.navy, borderRadius: 14,
    paddingVertical: 16, flexDirection: "row-reverse",
    alignItems: "center", justifyContent: "center", gap: 8,
  },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
});
