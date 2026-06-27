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
  ParcelSize,
  PARCEL_SIZE_LABELS,
  useApp,
} from "@/context/AppContext";

// ─── Types & Constants ────────────────────────────────────────────────────────

const PARCEL_SIZES: { key: ParcelSize; icon: string; weight: string }[] = [
  { key: "documents",     icon: "file-text",    weight: "أقل من 1 كغ" },
  { key: "small_carton",  icon: "package",      weight: "1–5 كغ" },
  { key: "medium_carton", icon: "box",          weight: "5–15 كغ" },
  { key: "large_carton",  icon: "archive",      weight: "15–30 كغ" },
  { key: "goods",         icon: "shopping-bag", weight: "أكثر من 30 كغ" },
];

// ─── Distance & Price ─────────────────────────────────────────────────────────

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(lat2 - lat1);
  const dLng = r(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimatePrice(km: number, size: ParcelSize): number {
  const base = 1500;
  const perKm = 35;
  const mult: Record<ParcelSize, number> = {
    documents: 0.8,
    small_carton: 1,
    medium_carton: 1.3,
    large_carton: 1.6,
    goods: 2,
  };
  return Math.ceil(((base + km * perKm) * (mult[size] ?? 1)) / 100) * 100;
}

function estimateHours(km: number): number {
  if (km < 50) return 4;
  if (km < 150) return 12;
  if (km < 300) return 24;
  return 48;
}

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
      style={[styles.locCard, location && styles.locCardFilled]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.locDot, { backgroundColor: dotColor }]} />
      <View style={styles.locBody}>
        <Text style={styles.locLabel}>{label}</Text>
        {location ? (
          <Text style={styles.locAddr} numberOfLines={2}>
            {location.shortAddress}
          </Text>
        ) : (
          <Text style={styles.locEmpty}>اضغط لتحديد الموقع على الخريطة</Text>
        )}
        {location?.governorate ? (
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

export default function SendParcelScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment, currentUser } = useApp();

  const [step, setStep] = useState(1);

  // Locations
  const [pickupLocation, setPickupLocation] = useState<MapLocation | null>(null);
  const [deliveryLocation, setDeliveryLocation] = useState<MapLocation | null>(null);
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDeliveryMap, setShowDeliveryMap] = useState(false);

  // Parcel details
  const [parcelSize, setParcelSize] = useState<ParcelSize | null>(null);
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [notes, setNotes] = useState("");

  const distanceKm =
    pickupLocation && deliveryLocation
      ? haversineKm(
          pickupLocation.lat, pickupLocation.lng,
          deliveryLocation.lat, deliveryLocation.lng
        )
      : null;
  const estimatedPrice = distanceKm && parcelSize ? estimatePrice(distanceKm, parcelSize) : null;
  const estimatedHours = distanceKm ? estimateHours(distanceKm) : null;

  const canNext1 = !!pickupLocation && !!deliveryLocation;
  const canSubmit =
    !!parcelSize &&
    !!description.trim() &&
    !!recipientName.trim() &&
    recipientPhone.length >= 9;

  const handleSubmit = () => {
    if (!pickupLocation || !deliveryLocation) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = "s" + Date.now();
    const trackingCode = "BR-2024-" + Math.floor(10000 + Math.random() * 90000);

    addShipment({
      id,
      trackingCode,
      type: "parcel",
      from: pickupLocation.governorate || pickupLocation.city || "موقع محدد",
      to: deliveryLocation.governorate || deliveryLocation.city || "موقع محدد",
      status: "pending_driver",
      createdAt: new Date().toISOString().split("T")[0],
      customerId: currentUser?.id ?? "",
      pickupLocation: "manual",
      pickupAddress: pickupLocation.shortAddress,
      parcelSize: parcelSize!,
      cargoDescription: description,
      weight: weight ? parseFloat(weight) : undefined,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      timeline: [
        { status: "pending_driver",  label: "تم تسجيل الطرد",             time: "الآن", completed: true,  current: false },
        { status: "driver_accepted", label: "قبل مكتب البرق الطرد",        time: "",    completed: false, current: true  },
        { status: "price_pending",   label: "إرسال التسعيرة",              time: "",    completed: false, current: false },
        { status: "payment_pending", label: "في انتظار الدفع",             time: "",    completed: false, current: false },
        { status: "confirmed",       label: "تأكيد الطلب",                 time: "",    completed: false, current: false },
        { status: "packed",          label: "تم التعبئة في المكتب",        time: "",    completed: false, current: false },
        { status: "in_transit",      label: "بدأ الشحن",                   time: "",    completed: false, current: false },
        { status: "arriving",        label: "تم الاستلام في مكتب الوكيل", time: "",    completed: false, current: false },
        { status: "delivered",       label: "تم التسليم للمستلم",          time: "",    completed: false, current: false },
      ],
    });

    router.replace("/(tabs)/orders");
  };

  const goBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else router.back();
  };

  const STEP_LABELS = ["المواقع", "تفاصيل الطرد", "ملاحظات"];

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
          {/* ── Header ── */}
          <View style={styles.header}>
            <TouchableOpacity onPress={goBack}>
              <Feather name="arrow-right" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>أرسل طرداً</Text>
            <View style={{ width: 22 }} />
          </View>

          {/* ── Step Bar ── */}
          <View style={styles.stepBar}>
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <TouchableOpacity
                  style={styles.stepItem}
                  onPress={() => step > s && setStep(s)}
                  disabled={step <= s}
                >
                  <View style={[
                    styles.stepDot,
                    step >= s && styles.stepDotActive,
                    step > s && styles.stepDotDone,
                  ]}>
                    {step > s ? (
                      <Feather name="check" size={11} color="#fff" />
                    ) : (
                      <Text style={[styles.stepNum, step === s && { color: "#fff" }]}>{s}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepLabel, step === s && styles.stepLabelActive]}>
                    {STEP_LABELS[s - 1]}
                  </Text>
                </TouchableOpacity>
                {s < 3 && (
                  <View style={[styles.stepConnector, step > s && styles.stepConnectorDone]} />
                )}
              </React.Fragment>
            ))}
          </View>

          {/* ── Content ── */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            {/* ════ STEP 1: المواقع ════ */}
            {step === 1 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>حدد مواقع الاستلام والتسليم</Text>
                <Text style={styles.stepSub}>
                  اضغط على أي موقع لفتح الخريطة وتحديد الموقع الدقيق
                </Text>

                {/* Route visual */}
                <View style={styles.routeCard}>
                  <LocationCard
                    location={pickupLocation}
                    label="موقع الاستلام"
                    dotColor={colors.light.gold}
                    onPress={() => setShowPickupMap(true)}
                  />
                  <View style={styles.routeArrow}>
                    <View style={styles.routeLineV} />
                    <View style={styles.routeArrowIcon}>
                      <Feather name="arrow-down" size={14} color={colors.light.mutedForeground} />
                    </View>
                    <View style={styles.routeLineV} />
                  </View>
                  <LocationCard
                    location={deliveryLocation}
                    label="موقع التسليم"
                    dotColor="#10B981"
                    onPress={() => setShowDeliveryMap(true)}
                  />
                </View>

                {/* Distance summary when both selected */}
                {distanceKm != null && (
                  <View style={styles.distanceCard}>
                    <View style={styles.distanceStat}>
                      <Feather name="map" size={16} color={colors.light.navy} />
                      <Text style={styles.distanceVal}>{distanceKm.toFixed(0)} كم</Text>
                      <Text style={styles.distanceLabel}>المسافة</Text>
                    </View>
                    <View style={styles.distanceDivider} />
                    <View style={styles.distanceStat}>
                      <Feather name="clock" size={16} color={colors.light.navy} />
                      <Text style={styles.distanceVal}>{estimatedHours} ساعة</Text>
                      <Text style={styles.distanceLabel}>وقت التوصيل</Text>
                    </View>
                    <View style={styles.distanceDivider} />
                    <View style={styles.distanceStat}>
                      <Feather name="tag" size={16} color={colors.light.gold} />
                      <Text style={[styles.distanceVal, { color: colors.light.gold }]}>
                        من {estimatePrice(distanceKm, "documents")?.toLocaleString()}
                      </Text>
                      <Text style={styles.distanceLabel}>سعر تقريبي (ر.ي)</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoBox}>
                  <Feather name="info" size={14} color={colors.light.gold} />
                  <Text style={styles.infoText}>
                    يمكنك إما التوجه لمكتب البرق بنفسك أو تحديد موقعك لإرسال مندوب الاستلام
                  </Text>
                </View>
              </View>
            )}

            {/* ════ STEP 2: تفاصيل الطرد ════ */}
            {step === 2 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>تفاصيل الطرد والمستلم</Text>
                <Text style={styles.stepSub}>أكمل معلومات الشحنة لنرسلها بأمان</Text>

                {/* Parcel Size */}
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>حجم الطرد *</Text>
                  <View style={styles.sizeGrid}>
                    {PARCEL_SIZES.map((item) => (
                      <TouchableOpacity
                        key={item.key}
                        style={[styles.sizeCard, parcelSize === item.key && styles.sizeCardActive]}
                        onPress={() => {
                          setParcelSize(item.key);
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }}
                        activeOpacity={0.8}
                      >
                        <Feather
                          name={item.icon as any}
                          size={22}
                          color={parcelSize === item.key ? "#fff" : colors.light.navy}
                        />
                        <Text style={[styles.sizeName, parcelSize === item.key && styles.sizeNameActive]}>
                          {PARCEL_SIZE_LABELS[item.key]}
                        </Text>
                        <Text style={[styles.sizeWeight, parcelSize === item.key && { color: "rgba(255,255,255,0.7)" }]}>
                          {item.weight}
                        </Text>
                        {parcelSize === item.key && (
                          <View style={styles.sizeCheck}>
                            <Feather name="check" size={10} color="#fff" />
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Price estimate */}
                {estimatedPrice && parcelSize && (
                  <View style={styles.priceEstimateBar}>
                    <Text style={styles.priceEstimateLabel}>السعر التقريبي: </Text>
                    <Text style={styles.priceEstimateValue}>{estimatedPrice.toLocaleString()} ر.ي</Text>
                    <Text style={styles.priceEstimateSub}> ({distanceKm?.toFixed(0)} كم)</Text>
                  </View>
                )}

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
                  <Text style={styles.fieldLabel}>محتوى الطرد *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="مثال: ملابس، كتب، أجهزة..."
                    value={description}
                    onChangeText={setDescription}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>اسم المستلم *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="الاسم الكامل للمستلم"
                    value={recipientName}
                    onChangeText={setRecipientName}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>هاتف المستلم *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="07xxxxxxxx"
                    value={recipientPhone}
                    onChangeText={setRecipientPhone}
                    keyboardType="phone-pad"
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                </View>
              </View>
            )}

            {/* ════ STEP 3: ملاحظات + تأكيد ════ */}
            {step === 3 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>مراجعة الطلب</Text>
                <Text style={styles.stepSub}>تحقق من المعلومات قبل الإرسال</Text>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>ملخص الشحنة</Text>
                  <View style={styles.summaryRouteRow}>
                    <View style={styles.summaryPoint}>
                      <View style={[styles.summaryDot, { backgroundColor: colors.light.gold }]} />
                      <Text style={styles.summaryAddr} numberOfLines={2}>
                        {pickupLocation?.shortAddress ?? "—"}
                      </Text>
                    </View>
                    <View style={styles.summaryLineV} />
                    <View style={styles.summaryPoint}>
                      <View style={[styles.summaryDot, { backgroundColor: "#10B981" }]} />
                      <Text style={styles.summaryAddr} numberOfLines={2}>
                        {deliveryLocation?.shortAddress ?? "—"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal}>{PARCEL_SIZE_LABELS[parcelSize!]}</Text>
                    <Text style={styles.summaryKey}>حجم الطرد</Text>
                  </View>
                  {weight ? (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryVal}>{weight} كغ</Text>
                      <Text style={styles.summaryKey}>الوزن</Text>
                    </View>
                  ) : null}
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal}>{description}</Text>
                    <Text style={styles.summaryKey}>المحتوى</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryVal}>{recipientName}</Text>
                    <Text style={styles.summaryKey}>المستلم</Text>
                  </View>
                  <View style={[styles.summaryRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                    <Text style={styles.summaryVal}>{recipientPhone}</Text>
                    <Text style={styles.summaryKey}>هاتف المستلم</Text>
                  </View>
                  {distanceKm != null && estimatedPrice && (
                    <>
                      <View style={styles.summaryDivider} />
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryVal}>{distanceKm.toFixed(0)} كم</Text>
                        <Text style={styles.summaryKey}>المسافة التقريبية</Text>
                      </View>
                      <View style={[styles.summaryRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                        <Text style={[styles.summaryVal, { color: colors.light.gold }]}>
                          {estimatedPrice.toLocaleString()} ر.ي
                        </Text>
                        <Text style={styles.summaryKey}>السعر التقريبي</Text>
                      </View>
                    </>
                  )}
                </View>

                {/* Notes */}
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>ملاحظات إضافية (اختياري)</Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="أي تعليمات خاصة للتوصيل..."
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={3}
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.flowNote}>
                  <Feather name="zap" size={13} color={colors.light.gold} />
                  <Text style={styles.flowNoteText}>
                    بعد إرسال الطلب، يتولى مكتب البرق معالجة شحنتك وإخطارك بالتسعيرة.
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
                ((step === 1 && !canNext1) || (step === 2 && !canSubmit)) && styles.nextBtnDisabled,
              ]}
              onPress={() => {
                if (step === 3) {
                  handleSubmit();
                } else {
                  setStep((s) => s + 1);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
              disabled={(step === 1 && !canNext1) || (step === 2 && !canSubmit)}
              activeOpacity={0.8}
            >
              <Text style={styles.nextBtnText}>
                {step === 3 ? "إرسال الطلب 📦" : "التالي"}
              </Text>
              <Feather name={step === 3 ? "send" : "arrow-left"} size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Map Modals */}
      <MapPickerModal
        visible={showPickupMap}
        title="موقع الاستلام"
        onClose={() => setShowPickupMap(false)}
        onConfirm={(loc) => {
          setPickupLocation(loc);
          setShowPickupMap(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }}
        initialLocation={pickupLocation ?? undefined}
      />
      <MapPickerModal
        visible={showDeliveryMap}
        title="موقع التسليم"
        onClose={() => setShowDeliveryMap(false)}
        onConfirm={(loc) => {
          setDeliveryLocation(loc);
          setShowDeliveryMap(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }}
        initialLocation={deliveryLocation ?? undefined}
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
    paddingHorizontal: 24, paddingBottom: 16, gap: 0,
  },
  stepItem: { alignItems: "center", gap: 4, flexShrink: 0 },
  stepDot: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: colors.light.border,
  },
  stepDotActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  stepDotDone: { backgroundColor: "#10B981", borderColor: "#10B981" },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 12, color: colors.light.mutedForeground },
  stepLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 10,
    color: colors.light.mutedForeground,
  },
  stepLabelActive: { color: colors.light.navy, fontFamily: "Cairo_600SemiBold" },
  stepConnector: { flex: 1, height: 2, backgroundColor: colors.light.border, marginBottom: 14 },
  stepConnectorDone: { backgroundColor: "#10B981" },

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
  locCardFilled: { backgroundColor: colors.light.card },
  locDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, flexShrink: 0 },
  locBody: { flex: 1, gap: 4 },
  locLabel: {
    fontFamily: "Cairo_600SemiBold", fontSize: 12,
    color: colors.light.mutedForeground, textAlign: "right",
  },
  locAddr: {
    fontFamily: "Cairo_700Bold", fontSize: 14,
    color: colors.light.foreground, textAlign: "right", lineHeight: 22,
  },
  locEmpty: {
    fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.mutedForeground, textAlign: "right",
  },
  locGovRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  locGov: {
    fontFamily: "Cairo_400Regular", fontSize: 11,
  },
  locAction: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  locActionAdd: { backgroundColor: colors.light.navy },
  locActionEdit: { backgroundColor: colors.light.muted, borderWidth: 1, borderColor: colors.light.border },

  routeArrow: {
    flexDirection: "column", alignItems: "center",
    paddingVertical: 0, marginHorizontal: 20,
    borderTopWidth: 1, borderBottomWidth: 1,
    borderColor: colors.light.border, paddingHorizontal: 0,
    height: 36, justifyContent: "center",
  },
  routeLineV: { width: 1, flex: 1, backgroundColor: colors.light.border },
  routeArrowIcon: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
  },

  // Distance card
  distanceCard: {
    flexDirection: "row-reverse",
    backgroundColor: colors.light.goldLight,
    borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: colors.light.gold,
  },
  distanceStat: { flex: 1, alignItems: "center", gap: 4 },
  distanceVal: {
    fontFamily: "Cairo_700Bold", fontSize: 14,
    color: colors.light.navy, textAlign: "center",
  },
  distanceLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 10,
    color: colors.light.mutedForeground, textAlign: "center",
  },
  distanceDivider: { width: 1, backgroundColor: colors.light.gold + "50", marginVertical: 4 },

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
  field: { gap: 8 },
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
  textarea: { minHeight: 80, paddingTop: 12 },

  // Parcel size grid
  sizeGrid: {
    flexDirection: "row-reverse", flexWrap: "wrap", gap: 10,
  },
  sizeCard: {
    width: "47%", backgroundColor: colors.light.card,
    borderRadius: 14, borderWidth: 1.5, borderColor: colors.light.border,
    padding: 14, alignItems: "center", gap: 6,
  },
  sizeCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  sizeName: {
    fontFamily: "Cairo_600SemiBold", fontSize: 12,
    color: colors.light.foreground, textAlign: "center",
  },
  sizeNameActive: { color: "#fff" },
  sizeWeight: {
    fontFamily: "Cairo_400Regular", fontSize: 10,
    color: colors.light.mutedForeground, textAlign: "center",
  },
  sizeCheck: {
    position: "absolute", top: 6, left: 6,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center", justifyContent: "center",
  },

  priceEstimateBar: {
    flexDirection: "row-reverse", alignItems: "center",
    backgroundColor: "#ECFDF5", borderRadius: 10,
    padding: 12, gap: 4,
    borderWidth: 1, borderColor: "#A7F3D0",
  },
  priceEstimateLabel: {
    fontFamily: "Cairo_400Regular", fontSize: 13, color: "#065F46",
  },
  priceEstimateValue: {
    fontFamily: "Cairo_700Bold", fontSize: 15, color: "#065F46",
  },
  priceEstimateSub: {
    fontFamily: "Cairo_400Regular", fontSize: 11, color: "#10B981",
  },

  // Summary card (step 3)
  summaryCard: {
    backgroundColor: colors.light.card, borderRadius: 18,
    padding: 16, gap: 12,
    borderWidth: 1, borderColor: colors.light.border,
  },
  summaryTitle: {
    fontFamily: "Cairo_700Bold", fontSize: 15,
    color: colors.light.foreground, textAlign: "right",
  },
  summaryRouteRow: { gap: 0 },
  summaryPoint: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 10 },
  summaryDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, flexShrink: 0 },
  summaryLineV: { width: 1, height: 20, backgroundColor: colors.light.border, marginRight: 4, marginLeft: "auto" },
  summaryAddr: {
    flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13,
    color: colors.light.foreground, textAlign: "right", lineHeight: 20,
  },
  summaryDivider: { height: 1, backgroundColor: colors.light.border },
  summaryRow: {
    flexDirection: "row-reverse", justifyContent: "space-between",
    alignItems: "center", paddingBottom: 8,
    borderBottomWidth: 1, borderBottomColor: colors.light.border,
  },
  summaryKey: {
    fontFamily: "Cairo_400Regular", fontSize: 12,
    color: colors.light.mutedForeground,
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
