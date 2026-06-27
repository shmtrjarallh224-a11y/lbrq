import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<"customer" | "driver" | null>(null);

  const handleContinue = () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/register", params: { type: selected } });
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === "web" ? 60 : insets.top + 20,
          paddingBottom: Platform.OS === "web" ? 40 : insets.bottom + 30,
        },
      ]}
    >
      {/* ── Brand ── */}
      <View style={styles.brand}>
        <View style={styles.logoRing}>
          <View style={styles.logoInner}>
            <Feather name="zap" size={38} color={colors.light.gold} />
          </View>
        </View>
        <Text style={styles.appName}>البرق</Text>
        <Text style={styles.tagline}>شحن آمن وموثوق عبر كل اليمن</Text>

        {/* trust row */}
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

      {/* ── Role Selection ── */}
      <View style={styles.roleSection}>
        <Text style={styles.roleTitle}>كيف تريد استخدام التطبيق؟</Text>

        {/* Customer */}
        <TouchableOpacity
          style={[styles.roleCard, selected === "customer" && styles.roleCardSelected]}
          onPress={() => {
            setSelected("customer");
            Haptics.selectionAsync();
          }}
          activeOpacity={0.75}
        >
          <View style={[styles.roleIconBox, selected === "customer" && styles.roleIconBoxSelected]}>
            <Feather
              name="user"
              size={26}
              color={selected === "customer" ? "#fff" : colors.light.navy}
            />
          </View>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleLabel, selected === "customer" && styles.roleLabelSelected]}>
              أنا عميل
            </Text>
            <Text style={styles.roleSub}>أريد نقل بضاعة أو إرسال طرود</Text>
          </View>
          <View style={[styles.radioOuter, selected === "customer" && styles.radioSelected]}>
            {selected === "customer" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>

        {/* Driver / Agent */}
        <TouchableOpacity
          style={[styles.roleCard, selected === "driver" && styles.roleCardSelected]}
          onPress={() => {
            setSelected("driver");
            Haptics.selectionAsync();
          }}
          activeOpacity={0.75}
        >
          <View style={[styles.roleIconBox, selected === "driver" && styles.roleIconBoxSelected]}>
            <Feather
              name="truck"
              size={26}
              color={selected === "driver" ? "#fff" : colors.light.navy}
            />
          </View>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleLabel, selected === "driver" && styles.roleLabelSelected]}>
              أنا وكيل / صاحب مركبة
            </Text>
            <Text style={styles.roleSub}>أمتلك ديانة أو شاحنة أو قاطرة</Text>
          </View>
          <View style={[styles.radioOuter, selected === "driver" && styles.radioSelected]}>
            {selected === "driver" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
      </View>

      {/* ── Actions ── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.continueBtn, !selected && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>إنشاء حساب جديد</Text>
          <View style={styles.arrowBox}>
            <Feather name="arrow-left" size={16} color={colors.light.navy} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push("/login")}
          activeOpacity={0.7}
        >
          <Text style={styles.loginBtnText}>لديّ حساب — </Text>
          <Text style={styles.loginBtnHighlight}>تسجيل الدخول</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.navy,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },

  /* Brand */
  brand: { alignItems: "center", gap: 10, paddingTop: 16 },
  logoRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 2,
    borderColor: "rgba(232,160,32,0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  logoInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(232,160,32,0.12)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.light.gold,
  },
  appName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 44,
    color: "#fff",
    letterSpacing: 3,
  },
  tagline: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    lineHeight: 22,
  },
  trustRow: {
    flexDirection: "row-reverse",
    gap: 8,
    marginTop: 6,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  trustChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(232,160,32,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(232,160,32,0.25)",
  },
  trustText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 11,
    color: colors.light.gold,
  },

  /* Roles */
  roleSection: { gap: 12 },
  roleTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "rgba(255,255,255,0.85)",
    textAlign: "right",
    marginBottom: 2,
  },
  roleCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 18,
    padding: 18,
    gap: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
  },
  roleCardSelected: {
    borderColor: colors.light.gold,
    backgroundColor: "rgba(232,160,32,0.10)",
  },
  roleIconBox: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  roleIconBoxSelected: {
    backgroundColor: colors.light.gold,
  },
  roleInfo: { flex: 1, gap: 4 },
  roleLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    textAlign: "right",
  },
  roleLabelSelected: { color: "#fff" },
  roleSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    textAlign: "right",
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { borderColor: colors.light.gold },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.light.gold,
  },

  /* Actions */
  actions: { gap: 12 },
  continueBtn: {
    backgroundColor: colors.light.gold,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  continueBtnDisabled: { opacity: 0.35 },
  continueBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: colors.light.navy,
  },
  arrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(26,39,68,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 2,
  },
  loginBtnText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.55)",
  },
  loginBtnHighlight: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.gold,
  },
});
