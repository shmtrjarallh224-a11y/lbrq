import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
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

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();

  const go = (type: "customer" | "driver") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/register", params: { type } });
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop:    Platform.OS === "web" ? 60 : insets.top + 20,
          paddingBottom: Platform.OS === "web" ? 48 : insets.bottom + 36,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Brand ── */}
      <View style={styles.brand}>
        <View style={styles.logoRing}>
          <View style={styles.logoInner}>
            <Feather name="zap" size={42} color={colors.light.gold} />
          </View>
        </View>
        <Text style={styles.appName}>البرق</Text>
        <Text style={styles.tagline}>شحن آمن وموثوق عبر اليمن</Text>

        <View style={styles.trustRow}>
          {[
            { icon: "shield" as const, label: "ضمان 100%" },
            { icon: "clock"  as const, label: "تتبع فوري"  },
            { icon: "star"   as const, label: "وكلاء موثّقون" },
          ].map((t) => (
            <View key={t.label} style={styles.trustChip}>
              <Feather name={t.icon} size={11} color={colors.light.gold} />
              <Text style={styles.trustText}>{t.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Divider ── */}
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>كيف تريد الانضمام؟</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* ── بطاقة العميل ── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconBox, { backgroundColor: "rgba(232,160,32,0.15)" }]}>
            <Feather name="user" size={28} color={colors.light.gold} />
          </View>
          <View style={styles.cardTitleWrap}>
            <Text style={styles.cardTitle}>أنا عميل</Text>
            <Text style={styles.cardSub}>أريد إرسال طرد أو شحنة</Text>
          </View>
        </View>

        <View style={styles.cardFeatures}>
          {[
            "أرسل الطرود بين المحافظات",
            "احجز ديانة بالمزاد الفوري",
            "تتبع شحنتك خطوة بخطوة",
          ].map((f) => (
            <View key={f} style={styles.featureRow}>
              <Feather name="check-circle" size={14} color={colors.light.gold} />
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.btnCustomer}
          onPress={() => go("customer")}
          activeOpacity={0.85}
        >
          <Text style={styles.btnCustomerText}>إنشاء حساب عميل</Text>
          <View style={styles.arrowBox}>
            <Feather name="arrow-left" size={15} color={colors.light.navy} />
          </View>
        </TouchableOpacity>
      </View>

      {/* ── بطاقة الوكيل ── */}
      <View style={[styles.card, styles.cardDriver]}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconBox, { backgroundColor: "rgba(232,160,32,0.2)" }]}>
            <Feather name="truck" size={28} color={colors.light.gold} />
          </View>
          <View style={styles.cardTitleWrap}>
            <Text style={[styles.cardTitle, { color: "#fff" }]}>أنا وكيل / صاحب مركبة</Text>
            <Text style={[styles.cardSub, { color: "rgba(255,255,255,0.6)" }]}>
              أمتلك شاحنة أو دينة أو قاطرة
            </Text>
          </View>
        </View>

        <View style={styles.cardFeatures}>
          {[
            "استقبل طلبات من عملاء قريبين",
            "أنت تحدد السعر وتقبل أو ترفض",
            "ابنِ سمعة وتقييماً مهنياً",
          ].map((f) => (
            <View key={f} style={styles.featureRow}>
              <Feather name="check-circle" size={14} color={colors.light.gold} />
              <Text style={[styles.featureText, { color: "rgba(255,255,255,0.85)" }]}>{f}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.btnDriver}
          onPress={() => go("driver")}
          activeOpacity={0.85}
        >
          <Text style={styles.btnDriverText}>إنشاء حساب وكيل</Text>
          <View style={[styles.arrowBox, { backgroundColor: "rgba(26,39,68,0.2)" }]}>
            <Feather name="arrow-left" size={15} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      {/* ── تسجيل الدخول ── */}
      <TouchableOpacity
        style={styles.loginLink}
        onPress={() => router.push("/login")}
        activeOpacity={0.7}
      >
        <Text style={styles.loginLinkText}>هل لديك حساب؟ </Text>
        <Text style={styles.loginLinkHighlight}>تسجيل الدخول</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.navy },
  content: { paddingHorizontal: 22, gap: 20 },

  /* Brand */
  brand: { alignItems: "center", gap: 12 },
  logoRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: "rgba(232,160,32,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(232,160,32,0.10)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.light.gold,
  },
  appName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 46,
    color: "#fff",
    letterSpacing: 3,
  },
  tagline: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
  },
  trustRow: {
    flexDirection: "row-reverse",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 4,
  },
  trustChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(232,160,32,0.1)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(232,160,32,0.22)",
  },
  trustText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 11,
    color: colors.light.gold,
  },

  /* Divider */
  divider: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginVertical: -4 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.12)" },
  dividerText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.45)",
  },

  /* Cards */
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 22,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  cardDriver: {
    backgroundColor: "rgba(255,255,255,0.10)",
    borderColor: "rgba(232,160,32,0.3)",
  },
  cardHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
  },
  cardIconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTitleWrap: { flex: 1, gap: 3 },
  cardTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.navy,
    textAlign: "right",
  },
  cardSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },

  /* Features */
  cardFeatures: { gap: 8, paddingHorizontal: 4 },
  featureRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.foreground,
    textAlign: "right",
    flex: 1,
  },

  /* Buttons */
  btnCustomer: {
    backgroundColor: colors.light.gold,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  btnCustomerText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.navy,
  },
  btnDriver: {
    backgroundColor: colors.light.gold,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  btnDriverText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.navy,
  },
  arrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(26,39,68,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Login Link */
  loginLink: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 2,
  },
  loginLinkText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.55)",
  },
  loginLinkHighlight: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.gold,
  },
});
