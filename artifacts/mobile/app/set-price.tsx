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
import { useApp } from "@/context/AppContext";

// ── تحويل الرقم إلى كلمات عربية ──────────────────────────────────────────────
function numberToArabicWords(n: number): string {
  if (!n || n <= 0 || isNaN(n)) return "ريال يمني";

  const _ones = [
    "", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة",
    "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر",
    "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر",
  ];
  const _tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  const _hundreds = ["", "مئة", "مئتان", "ثلاثمئة", "أربعمئة", "خمسمئة", "ستمئة", "سبعمئة", "ثمانمئة", "تسعمئة"];

  function below100(x: number): string {
    if (x === 0) return "";
    if (x < 20) return _ones[x];
    const t = Math.floor(x / 10), o = x % 10;
    return o > 0 ? _ones[o] + " و" + _tens[t] : _tens[t];
  }

  function below1000(x: number): string {
    if (x === 0) return "";
    const h = Math.floor(x / 100), rem = x % 100;
    const hStr = _hundreds[h] ?? "";
    const rStr = below100(rem);
    if (!hStr) return rStr;
    if (!rStr) return hStr;
    return hStr + " و" + rStr;
  }

  function below1M(x: number): string {
    if (x === 0) return "";
    const k = Math.floor(x / 1000), rem = x % 1000;
    let kStr = "";
    if (k === 1) kStr = "ألف";
    else if (k === 2) kStr = "ألفان";
    else if (k <= 10) kStr = _ones[k] + " آلاف";
    else kStr = below1000(k) + " ألفاً";
    const rStr = below1000(rem);
    if (!rStr) return kStr;
    return kStr + " و" + rStr;
  }

  let result = "";
  if (n >= 1_000_000) {
    const m = Math.floor(n / 1_000_000), rem = n % 1_000_000;
    let mStr = "";
    if (m === 1) mStr = "مليون";
    else if (m === 2) mStr = "مليونان";
    else if (m <= 10) mStr = _ones[m] + " ملايين";
    else mStr = below1000(m) + " مليون";
    result = mStr + (rem > 0 ? " و" + below1M(rem) : "");
  } else if (n >= 1000) {
    result = below1M(n);
  } else {
    result = below1000(n);
  }

  return result + " ريال يمني";
}
function priceSubtitle(n: number): string {
  return numberToArabicWords(n);
}

export default function SetPriceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, driverSetPrice } = useApp();

  const shipment = shipments.find((s) => s.id === id);

  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("2");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment) {
    return null;
  }

  const handleSend = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    driverSetPrice(id!, {
      amount: parseFloat(amount),
      estimatedDays: parseInt(days) || 2,
      note: note.trim() || `شحنة من ${shipment.from} إلى ${shipment.to}`,
      quotedAt: new Date().toISOString().split("T")[0],
    });
    setTimeout(() => {
      setLoading(false);
      router.back();
    }, 500);
  };

  const canSend = amount && parseFloat(amount) > 0;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.container, { paddingTop: topPadding }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تحديد التسعيرة</Text>
          <View style={{ width: 22 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Order Summary */}
          <View style={styles.orderCard}>
            <Text style={styles.orderCardTitle}>ملخص الطلب</Text>
            <View style={styles.routeBox}>
              <View style={styles.routePoint}>
                <View style={[styles.dot, { backgroundColor: colors.light.gold }]} />
                <View>
                  <Text style={styles.routeLabel}>من</Text>
                  <Text style={styles.routePlace}>{shipment.from}</Text>
                </View>
              </View>
              <View style={styles.routeDivider} />
              <View style={styles.routePoint}>
                <View style={[styles.dot, { backgroundColor: colors.light.success }]} />
                <View>
                  <Text style={styles.routeLabel}>إلى</Text>
                  <Text style={styles.routePlace}>{shipment.to}</Text>
                </View>
              </View>
            </View>
            {shipment.cargoDescription && (
              <Text style={styles.cargo}>{shipment.cargoDescription}</Text>
            )}
            {shipment.weight && (
              <Text style={styles.weight}>الوزن: {shipment.weight} كغ</Text>
            )}
          </View>

          {/* Price Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>حدد سعرك</Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>مبلغ الشحن (ريال يمني) *</Text>
              <View style={styles.amountBox}>
                <Text style={styles.currency}>ر.ي</Text>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    textAlign="right"
                    placeholderTextColor={colors.light.mutedForeground}
                  />
                  {amount && parseFloat(amount) > 0 && (
                    <Text style={styles.amountSubtitle}>
                      {priceSubtitle(parseFloat(amount))}
                    </Text>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>مدة التوصيل المتوقعة (أيام)</Text>
              <View style={styles.daysRow}>
                {["1", "2", "3", "5", "7"].map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.dayChip, days === d && styles.dayChipSelected]}
                    onPress={() => setDays(d)}
                  >
                    <Text
                      style={[styles.dayText, days === d && styles.dayTextSelected]}
                    >
                      {d} يوم
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>ملاحظات للعميل (اختياري)</Text>
              <TextInput
                style={[styles.input, styles.textarea]}
                placeholder="مثال: الشحن يومياً من صنعاء إلى عدن صباحاً"
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Preview */}
          {amount && parseFloat(amount) > 0 && (
            <View style={styles.preview}>
              <Text style={styles.previewTitle}>معاينة الإشعار للعميل</Text>
              <View style={styles.previewCard}>
                <View style={styles.previewIcon}>
                  <Feather name="bell" size={20} color={colors.light.gold} />
                </View>
                <View style={styles.previewText}>
                  <Text style={styles.previewHead}>💰 وصلتك تسعيرة جديدة</Text>
                  <Text style={styles.previewBody}>
                    شحنة {shipment.from} → {shipment.to} بمبلغ{" "}
                    {parseFloat(amount).toLocaleString()} ر.ي خلال {days} يوم
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Bar */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
          ]}
        >
          <TouchableOpacity
            style={[styles.sendBtn, (!canSend || loading) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!canSend || loading}
            activeOpacity={0.8}
          >
            <Feather name="send" size={18} color="#fff" />
            <Text style={styles.sendBtnText}>
              {loading ? "جاري الإرسال..." : "إرسال التسعيرة للعميل"}
            </Text>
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
  content: { paddingHorizontal: 20, gap: 18 },
  orderCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  orderCardTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  routeBox: { gap: 4 },
  routePoint: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingVertical: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  routeLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  routePlace: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  routeDivider: {
    width: 2,
    height: 14,
    backgroundColor: colors.light.border,
    marginRight: 4,
  },
  cargo: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.foreground,
    textAlign: "right",
    borderRightWidth: 3,
    borderRightColor: colors.light.gold,
    paddingRight: 10,
    lineHeight: 20,
  },
  weight: {
    fontFamily: "Cairo_500Medium",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  section: { gap: 16 },
  sectionTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.foreground,
    textAlign: "right",
  },
  field: { gap: 8 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  amountBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.light.navy,
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 10,
  },
  currency: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.mutedForeground,
    paddingVertical: 14,
  },
  amountInput: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.navy,
    paddingVertical: 10,
    textAlign: "right",
  },
  amountSubtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "right",
    paddingBottom: 8,
    letterSpacing: 0.2,
  },
  daysRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.light.muted,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  dayChipSelected: {
    backgroundColor: colors.light.navy,
    borderColor: colors.light.navy,
  },
  dayText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  dayTextSelected: { color: "#fff", fontFamily: "Cairo_600SemiBold" },
  input: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
  },
  textarea: { minHeight: 90, paddingTop: 12 },
  preview: { gap: 10 },
  previewTitle: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  previewCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
  },
  previewIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(232,160,32,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  previewText: { flex: 1, gap: 6 },
  previewHead: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: "#fff",
    textAlign: "right",
  },
  previewBody: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    textAlign: "right",
    lineHeight: 20,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
    backgroundColor: colors.light.background,
  },
  sendBtn: {
    backgroundColor: colors.light.gold,
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { fontFamily: "Cairo_700Bold", fontSize: 17, color: "#fff" },
});
