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

// ─── Types ────────────────────────────────────────────────────────────────────

const PARCEL_SIZES: { key: ParcelSize; icon: string; desc: string; weight: string }[] = [
  { key: "documents",     icon: "file-text",    desc: "رسائل، أوراق رسمية، وثائق",       weight: "أقل من 1 كغ" },
  { key: "small_carton",  icon: "package",      desc: "كرتون صغير",                       weight: "1–5 كغ" },
  { key: "medium_carton", icon: "box",          desc: "كرتون متوسط",                      weight: "5–15 كغ" },
  { key: "large_carton",  icon: "archive",      desc: "كرتون كبير",                       weight: "15–30 كغ" },
  { key: "goods",         icon: "shopping-bag", desc: "بضائع متنوعة أو حمولة كبيرة",     weight: "أكثر من 30 كغ" },
];

// ─── Distance & Price calculation ────────────────────────────────────────────

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimatePrice(km: number, size: ParcelSize): number {
  const base = 1500;
  const perKm = 35;
  const sizeMultiplier: Record<ParcelSize, number> = {
    documents: 0.8,
    small_carton: 1,
    medium_carton: 1.3,
    large_carton: 1.6,
    goods: 2,
  };
  return Math.ceil((base + km * perKm) * (sizeMultiplier[size] ?? 1) / 100) * 100;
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
  onEdit,
  onOpen,
}: {
  location: MapLocation | null;
  label: string;
  onEdit: () => void;
  onOpen: () => void;
}) {
  if (!location) {
    return (
      <TouchableOpacity style={styles.locEmpty} onPress={onOpen} activeOpacity={0.8}>
        <View style={styles.locEmptyIcon}>
          <Feather name="map-pin" size={22} color={colors.light.navy} />
        </View>
        <View style={styles.locEmptyText}>
          <Text style={styles.locEmptyTitle}>{label}</Text>
          <Text style={styles.locEmptySub}>اضغط لتحديد الموقع على الخريطة</Text>
        </View>
        <Feather name="chevron-left" size={20} color={colors.light.mutedForeground} />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.locCard}>
      <View style={styles.locCardLeft}>
        <View style={styles.locCardIcon}>
          <Feather name="map-pin" size={18} color="#fff" />
        </View>
      </View>
      <View style={styles.locCardInfo}>
        <Text style={styles.locCardAddr} numberOfLines={2}>
          {location.shortAddress}
        </Text>
        <View style={styles.locCardMeta}>
          {location.governorate ? (
            <View style={styles.locTag}>
              <Text style={styles.locTagText}>{location.governorate}</Text>
            </View>
          ) : null}
          {location.city && location.city !== location.governorate ? (
            <View style={styles.locTag}>
              <Text style={styles.locTagText}>{location.city}</Text>
            </View>
          ) : null}
          {location.district ? (
            <View style={styles.locTag}>
              <Text style={styles.locTagText}>{location.district}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.locCoords}>
          {location.lat.toFixed(5)}°N, {location.lng.toFixed(5)}°E
        </Text>
      </View>
      <TouchableOpacity style={styles.locEditBtn} onPress={onEdit}>
        <Feather name="edit-2" size={14} color={colors.light.navy} />
      </TouchableOpacity>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function SendParcelScreen() {
  const insets = useSafeAreaInsets();
  const { addShipment, currentUser } = useApp();

  const [step, setStep] = useState(1);

  // Step 1 – Pickup location
  const [pickupLocation, setPickupLocation] = useState<MapLocation | null>(null);
  const [showPickupMap, setShowPickupMap] = useState(false);

  // Step 2 – Delivery location
  const [deliveryLocation, setDeliveryLocation] = useState<MapLocation | null>(null);
  const [showDeliveryMap, setShowDeliveryMap] = useState(false);

  // Step 3 – Parcel details
  const [parcelSize, setParcelSize] = useState<ParcelSize | null>(null);
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");

  // Distance / price
  const distanceKm =
    pickupLocation && deliveryLocation
      ? haversineKm(
          pickupLocation.lat, pickupLocation.lng,
          deliveryLocation.lat, deliveryLocation.lng
        )
      : null;

  const estimatedPrice = distanceKm && parcelSize ? estimatePrice(distanceKm, parcelSize) : null;
  const estimatedHours = distanceKm ? estimateHours(distanceKm) : null;

  // Validation
  const canNext1 = !!pickupLocation;
  const canNext2 = !!deliveryLocation;
  const canSubmit = !!parcelSize && !!description.trim() && !!recipientName.trim() && recipientPhone.length >= 9;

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

  const goNext = () => {
    setStep((s) => s + 1);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const goBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else router.back();
  };

  const STEP_LABELS = ["موقع الاستلام", "موقع التسليم", "تفاصيل الطرد"];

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
                  style={[styles.stepItem, step === s && styles.stepItemActive, step > s && styles.stepItemDone]}
                  onPress={() => step > s && setStep(s)}
                  disabled={step <= s}
                >
                  <View style={[styles.stepDot, step >= s && styles.stepDotActive, step > s && styles.stepDotDone]}>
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
            {/* ════ STEP 1: Pickup Location ════ */}
            {step === 1 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>موقع استلام الطرد</Text>
                <Text style={styles.stepSub}>
                  حدد الموقع الدقيق الذي سنستلم منه طردك
                </Text>

                <LocationCard
                  location={pickupLocation}
                  label="نقطة الاستلام"
                  onOpen={() => setShowPickupMap(true)}
                  onEdit={() => setShowPickupMap(true)}
                />

                {pickupLocation && (
                  <View style={styles.locationDetails}>
                    <Text style={styles.locationDetailsTitle}>تفاصيل الموقع</Text>
                    {pickupLocation.road ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{pickupLocation.road}</Text>
                        <Text style={styles.detailKey}>الشارع</Text>
                      </View>
                    ) : null}
                    {pickupLocation.district ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{pickupLocation.district}</Text>
                        <Text style={styles.detailKey}>الحي</Text>
                      </View>
                    ) : null}
                    {pickupLocation.city ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{pickupLocation.city}</Text>
                        <Text style={styles.detailKey}>المدينة</Text>
                      </View>
                    ) : null}
                    {pickupLocation.governorate ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{pickupLocation.governorate}</Text>
                        <Text style={styles.detailKey}>المحافظة</Text>
                      </View>
                    ) : null}
                    <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                      <Text style={styles.detailVal}>
                        {pickupLocation.lat.toFixed(5)}°N, {pickupLocation.lng.toFixed(5)}°E
                      </Text>
                      <Text style={styles.detailKey}>الإحداثيات</Text>
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.openMapBtn}
                  onPress={() => setShowPickupMap(true)}
                  activeOpacity={0.8}
                >
                  <Feather name="map" size={18} color={colors.light.navy} />
                  <Text style={styles.openMapBtnText}>
                    {pickupLocation ? "تعديل الموقع على الخريطة" : "افتح الخريطة لتحديد الموقع"}
                  </Text>
                </TouchableOpacity>

                <View style={styles.infoBox}>
                  <Feather name="info" size={14} color={colors.light.gold} />
                  <Text style={styles.infoText}>
                    يمكنك إما التوجه لمكتب البرق بنفسك أو تحديد موقعك لإرسال مندوب الاستلام
                  </Text>
                </View>
              </View>
            )}

            {/* ════ STEP 2: Delivery Location ════ */}
            {step === 2 && (
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>موقع التسليم</Text>
                <Text style={styles.stepSub}>
                  حدد مكان تسليم الطرد للمستلم بدقة
                </Text>

                <LocationCard
                  location={deliveryLocation}
                  label="نقطة التسليم"
                  onOpen={() => setShowDeliveryMap(true)}
                  onEdit={() => setShowDeliveryMap(true)}
                />

                {deliveryLocation && (
                  <View style={styles.locationDetails}>
                    <Text style={styles.locationDetailsTitle}>تفاصيل موقع التسليم</Text>
                    {deliveryLocation.road ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{deliveryLocation.road}</Text>
                        <Text style={styles.detailKey}>الشارع</Text>
                      </View>
                    ) : null}
                    {deliveryLocation.district ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{deliveryLocation.district}</Text>
                        <Text style={styles.detailKey}>الحي</Text>
                      </View>
                    ) : null}
                    {deliveryLocation.city ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{deliveryLocation.city}</Text>
                        <Text style={styles.detailKey}>المدينة</Text>
                      </View>
                    ) : null}
                    {deliveryLocation.governorate ? (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailVal}>{deliveryLocation.governorate}</Text>
                        <Text style={styles.detailKey}>المحافظة</Text>
                      </View>
                    ) : null}
                    <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                      <Text style={styles.detailVal}>
                        {deliveryLocation.lat.toFixed(5)}°N, {deliveryLocation.lng.toFixed(5)}°E
                      </Text>
                      <Text style={styles.detailKey}>الإحداثيات</Text>
                    </View>
                  </View>
                )}

                {/* Distance + Estimate Card */}
                {distanceKm != null && (
                  <View style={styles.estimateCard}>
                    <Text style={styles.estimateTitle}>حساب المسافة والتكلفة</Text>
                    <View style={styles.estimateGrid}>
                      <View style={styles.estimateStat}>
                        <Text style={styles.estimateValue}>{distanceKm.toFixed(0)} كم</Text>
                        <Text style={styles.estimateLabel}>المسافة التقريبية</Text>
                      </View>
                      <View style={styles.estimateDivider} />
                      <View style={styles.estimateStat}>
                        <Text style={styles.estimateValue}>{estimatedHours} س</Text>
                        <Text style={styles.estimateLabel}>وقت التوصيل</Text>
                      </View>
                      <View style={styles.estimateDivider} />
                      <View style={styles.estimateStat}>
                        <Text style={[styles.estimateValue, { color: colors.light.gold }]}>
                          {parcelSize ? (estimatedPrice?.toLocaleString() + " ر.ي") : "—"}
                        </Text>
                        <Text style={styles.estimateLabel}>سعر تقريبي</Text>
                      </View>
                    </View>
                    {!parcelSize && (
                      <Text style={styles.estimateNote}>
                        * حدد حجم الطرد في الخطوة التالية لحساب السعر
                      </Text>
                    )}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.openMapBtn}
                  onPress={() => setShowDeliveryMap(true)}
                  activeOpacity={0.8}
                >
                  <Feather name="map" size={18} color={colors.light.navy} />
                  <Text style={styles.openMapBtnText}>
                    {deliveryLocation ? "تعديل موقع التسليم" : "افتح الخريطة لتحديد موقع التسليم"}
                  </Text>
                </TouchableOpacity>

                {/* Route summary */}
                {pickupLocation && deliveryLocation && (
                  <View style={styles.routeSummary}>
                    <View style={styles.routeSummaryPoint}>
                      <View style={[styles.routeDot, { backgroundColor: colors.light.gold }]} />
                      <Text style={styles.routePointText} numberOfLines={2}>
                        {pickupLocation.shortAddress}
                      </Text>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routeSummaryPoint}>
                      <View style={[styles.routeDot, { backgroundColor: "#10B981" }]} />
                      <Text style={styles.routePointText} numberOfLines={2}>
                        {deliveryLocation.shortAddress}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* ════ STEP 3: Parcel Details ════ */}
            {step === 3 && (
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

                {/* Estimate if available */}
                {estimatedPrice && parcelSize && (
                  <View style={styles.priceEstimateBar}>
                    <Text style={styles.priceEstimateLabel}>سعر تقريبي: </Text>
                    <Text style={styles.priceEstimateValue}>{estimatedPrice.toLocaleString()} ر.ي</Text>
                    <Text style={styles.priceEstimateSub}> (المسافة {distanceKm?.toFixed(0)} كم)</Text>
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

                {/* Full summary */}
                {pickupLocation && deliveryLocation && (
                  <View style={styles.finalSummary}>
                    <Text style={styles.summaryTitle}>ملخص الطلب</Text>

                    <View style={styles.summaryRouteRow}>
                      <View style={styles.summaryPoint}>
                        <View style={[styles.routeDot, { backgroundColor: colors.light.gold }]} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.summaryPointRole}>الاستلام</Text>
                          <Text style={styles.summaryPointAddr} numberOfLines={2}>
                            {pickupLocation.shortAddress}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.summaryConnector} />
                      <View style={styles.summaryPoint}>
                        <View style={[styles.routeDot, { backgroundColor: "#10B981" }]} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.summaryPointRole}>التسليم</Text>
                          <Text style={styles.summaryPointAddr} numberOfLines={2}>
                            {deliveryLocation.shortAddress}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.summaryStats}>
                      <View style={styles.summaryStat}>
                        <Text style={styles.summaryStatVal}>{distanceKm?.toFixed(0)} كم</Text>
                        <Text style={styles.summaryStatKey}>المسافة</Text>
                      </View>
                      <View style={styles.summaryStatDiv} />
                      <View style={styles.summaryStat}>
                        <Text style={styles.summaryStatVal}>{estimatedHours} س</Text>
                        <Text style={styles.summaryStatKey}>التوصيل</Text>
                      </View>
                      <View style={styles.summaryStatDiv} />
                      <View style={styles.summaryStat}>
                        <Text style={[styles.summaryStatVal, { color: colors.light.gold }]}>
                          ~{estimatedPrice?.toLocaleString()} ر.ي
                        </Text>
                        <Text style={styles.summaryStatKey}>سعر تقريبي</Text>
                      </View>
                    </View>
                  </View>
                )}

                <View style={styles.pendingNote}>
                  <Feather name="zap" size={13} color={colors.light.gold} />
                  <Text style={styles.pendingNoteText}>
                    بعد إرسال الطلب، يراجعه مكتب البرق ويرسل التسعيرة النهائية. أنت توافق ثم تدفع إلكترونياً.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* ── Bottom button ── */}
          <View style={[styles.bottomBar, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
            <TouchableOpacity
              style={[
                styles.nextBtn,
                ((step === 1 && !canNext1) ||
                 (step === 2 && !canNext2) ||
                 (step === 3 && !canSubmit)) && styles.nextBtnDisabled,
              ]}
              onPress={() => (step === 3 ? handleSubmit() : goNext())}
              disabled={
                (step === 1 && !canNext1) ||
                (step === 2 && !canNext2) ||
                (step === 3 && !canSubmit)
              }
              activeOpacity={0.85}
            >
              <Text style={styles.nextBtnText}>
                {step === 3 ? "إرسال الطلب وانتظار التسعيرة" : step === 1 ? "التالي: موقع التسليم" : "التالي: تفاصيل الطرد"}
              </Text>
              <Feather name={step === 3 ? "send" : "arrow-left"} size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ── Map Modals ── */}
      <MapPickerModal
        visible={showPickupMap}
        title="📍 موقع الاستلام"
        onClose={() => setShowPickupMap(false)}
        onConfirm={(loc) => {
          setPickupLocation(loc);
          setShowPickupMap(false);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }}
        initialLocation={pickupLocation ?? undefined}
      />

      <MapPickerModal
        visible={showDeliveryMap}
        title="📦 موقع التسليم"
        onClose={() => setShowDeliveryMap(false)}
        onConfirm={(loc) => {
          setDeliveryLocation(loc);
          setShowDeliveryMap(false);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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

  // Step bar
  stepBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  stepItem: { alignItems: "center", gap: 5 },
  stepItemActive: {},
  stepItemDone: {},
  stepDot: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: colors.light.border,
  },
  stepDotActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  stepDotDone:   { backgroundColor: "#10B981", borderColor: "#10B981" },
  stepNum: { fontFamily: "Cairo_700Bold", fontSize: 12, color: colors.light.mutedForeground },
  stepLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 10,
    color: colors.light.mutedForeground,
    textAlign: "center",
    width: 64,
  },
  stepLabelActive: { fontFamily: "Cairo_600SemiBold", color: colors.light.navy },
  stepConnector: { flex: 1, height: 2, backgroundColor: colors.light.border, marginTop: -15, marginHorizontal: 2 },
  stepConnectorDone: { backgroundColor: "#10B981" },

  // Body
  body: { paddingHorizontal: 20, gap: 16 },
  stepContent: { gap: 16 },
  stepTitle: { fontFamily: "Cairo_700Bold", fontSize: 22, color: colors.light.foreground, textAlign: "right" },
  stepSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 22,
    marginTop: -8,
  },

  // Empty location
  locEmpty: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.light.border,
    borderStyle: "dashed",
  },
  locEmptyIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.light.gold,
  },
  locEmptyText: { flex: 1 },
  locEmptyTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.foreground, textAlign: "right" },
  locEmptySub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "right", marginTop: 3 },

  // Filled location card
  locCard: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: colors.light.goldLight,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  locCardLeft: {},
  locCardIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.light.navy,
    alignItems: "center", justifyContent: "center",
  },
  locCardInfo: { flex: 1, gap: 6 },
  locCardAddr: { fontFamily: "Cairo_700Bold", fontSize: 14, color: colors.light.navy, textAlign: "right", lineHeight: 22 },
  locCardMeta: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 },
  locTag: { backgroundColor: "rgba(26,39,68,0.12)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  locTagText: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.navy },
  locCoords: { fontFamily: "Cairo_400Regular", fontSize: 10, color: "rgba(26,39,68,0.5)", textAlign: "right" },
  locEditBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: "rgba(26,39,68,0.1)",
    alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },

  // Location Details
  locationDetails: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  locationDetailsTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  detailKey: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground },
  detailVal: { fontFamily: "Cairo_500Medium", fontSize: 13, color: colors.light.foreground, textAlign: "right", flex: 1, paddingRight: 10 },

  // Open map button
  openMapBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.light.goldLight,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  openMapBtnText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy },

  // Info box
  infoBox: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  infoText: { flex: 1, fontFamily: "Cairo_400Regular", fontSize: 13, color: "#92400E", textAlign: "right", lineHeight: 20 },

  // Estimate card
  estimateCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  estimateTitle: { fontFamily: "Cairo_700Bold", fontSize: 14, color: "rgba(255,255,255,0.85)", textAlign: "right" },
  estimateGrid: { flexDirection: "row-reverse", alignItems: "center" },
  estimateStat: { flex: 1, alignItems: "center", gap: 4 },
  estimateValue: { fontFamily: "Cairo_700Bold", fontSize: 17, color: "#fff" },
  estimateLabel: { fontFamily: "Cairo_400Regular", fontSize: 11, color: "rgba(255,255,255,0.6)" },
  estimateDivider: { width: 1, height: 36, backgroundColor: "rgba(255,255,255,0.2)" },
  estimateNote: { fontFamily: "Cairo_400Regular", fontSize: 11, color: "rgba(255,255,255,0.5)", textAlign: "right" },

  // Route summary
  routeSummary: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  routeSummaryPoint: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 10 },
  routeDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, flexShrink: 0 },
  routePointText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.foreground, textAlign: "right", flex: 1, lineHeight: 20 },
  routeLine: { width: 2, height: 14, backgroundColor: colors.light.border, marginRight: 5 },

  // Step 3 styles
  field: { gap: 10 },
  fieldLabel: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
  input: {
    backgroundColor: colors.light.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
  },
  textarea: { minHeight: 90, paddingTop: 12 },

  // Parcel size grid
  sizeGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  sizeCard: {
    width: "47%",
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    padding: 14,
    alignItems: "center",
    gap: 6,
    position: "relative",
  },
  sizeCardActive: { backgroundColor: colors.light.navy, borderColor: colors.light.navy },
  sizeName: { fontFamily: "Cairo_700Bold", fontSize: 13, color: colors.light.foreground, textAlign: "center" },
  sizeNameActive: { color: "#fff" },
  sizeWeight: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground, textAlign: "center" },
  sizeCheck: {
    position: "absolute", top: 8, left: 8,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: "#10B981",
    alignItems: "center", justifyContent: "center",
  },

  // Price estimate bar
  priceEstimateBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    gap: 4,
  },
  priceEstimateLabel: { fontFamily: "Cairo_400Regular", fontSize: 13, color: "#065F46" },
  priceEstimateValue: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#065F46" },
  priceEstimateSub: { fontFamily: "Cairo_400Regular", fontSize: 12, color: "#6EE7B7" },

  // Final summary
  finalSummary: {
    backgroundColor: colors.light.goldLight,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  summaryTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy, textAlign: "right" },
  summaryRouteRow: { gap: 6 },
  summaryConnector: { width: 2, height: 16, backgroundColor: "rgba(26,39,68,0.3)", marginRight: 5 },
  summaryPoint: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 10 },
  summaryPointRole: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground, textAlign: "right" },
  summaryPointAddr: { fontFamily: "Cairo_600SemiBold", fontSize: 13, color: colors.light.navy, textAlign: "right", lineHeight: 20 },
  summaryStats: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "rgba(26,39,68,0.06)",
    borderRadius: 12,
    paddingVertical: 12,
  },
  summaryStat: { flex: 1, alignItems: "center", gap: 3 },
  summaryStatVal: { fontFamily: "Cairo_700Bold", fontSize: 16, color: colors.light.navy },
  summaryStatKey: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground },
  summaryStatDiv: { width: 1, height: 30, backgroundColor: "rgba(26,39,68,0.15)" },

  pendingNote: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: colors.light.muted,
    padding: 12,
    borderRadius: 10,
  },
  pendingNoteText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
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
  nextBtnText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff" },
});
