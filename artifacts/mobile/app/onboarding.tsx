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
      {/* Brand */}
      <View style={styles.brand}>
        <View style={styles.logoBox}>
          <Feather name="truck" size={36} color={colors.light.gold} />
        </View>
        <Text style={styles.appName}>البرق</Text>
        <Text style={styles.tagline}>شحن آمن وموثوق عبر كل اليمن</Text>
      </View>

      {/* Role Selection */}
      <View style={styles.roleSection}>
        <Text style={styles.roleTitle}>كيف تريد استخدام التطبيق؟</Text>

        <TouchableOpacity
          style={[styles.roleCard, selected === "customer" && styles.roleCardSelected]}
          onPress={() => {
            setSelected("customer");
            Haptics.selectionAsync();
          }}
          activeOpacity={0.7}
        >
          <View style={[styles.roleIcon, selected === "customer" && styles.roleIconSelected]}>
            <Feather name="user" size={28} color={selected === "customer" ? "#fff" : colors.light.navy} />
          </View>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleLabel, selected === "customer" && styles.roleLabelSelected]}>
              أنا عميل
            </Text>
            <Text style={styles.roleSub}>أريد نقل بضاعة أو إرسال طرود</Text>
          </View>
          <View style={[styles.radioOuter, selected === "customer" && styles.radioOuterSelected]}>
            {selected === "customer" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleCard, selected === "driver" && styles.roleCardSelected]}
          onPress={() => {
            setSelected("driver");
            Haptics.selectionAsync();
          }}
          activeOpacity={0.7}
        >
          <View style={[styles.roleIcon, selected === "driver" && styles.roleIconSelected]}>
            <Feather name="truck" size={28} color={selected === "driver" ? "#fff" : colors.light.navy} />
          </View>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleLabel, selected === "driver" && styles.roleLabelSelected]}>
              أنا وكيل / صاحب مركبة
            </Text>
            <Text style={styles.roleSub}>أمتلك ديانة أو شاحنة أو قاطرة</Text>
          </View>
          <View style={[styles.radioOuter, selected === "driver" && styles.radioOuterSelected]}>
            {selected === "driver" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.continueBtn, !selected && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.8}
        >
          <Text style={styles.continueBtnText}>إنشاء حساب جديد</Text>
          <Feather name="arrow-left" size={18} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push("/login")}
          activeOpacity={0.7}
        >
          <Text style={styles.loginBtnText}>لديّ حساب — تسجيل الدخول</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  brand: {
    alignItems: "center",
    gap: 12,
    paddingTop: 20,
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.light.navy,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  appName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 40,
    color: colors.light.navy,
    letterSpacing: 2,
  },
  tagline: {
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 24,
  },
  roleSection: {
    gap: 14,
  },
  roleTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 4,
  },
  roleCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.card,
    borderRadius: 18,
    padding: 18,
    gap: 14,
    borderWidth: 2,
    borderColor: colors.light.border,
  },
  roleCardSelected: {
    borderColor: colors.light.gold,
    backgroundColor: colors.light.goldLight,
  },
  roleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  roleIconSelected: {
    backgroundColor: colors.light.navy,
  },
  roleInfo: {
    flex: 1,
    gap: 4,
  },
  roleLabel: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: colors.light.foreground,
    textAlign: "right",
  },
  roleLabelSelected: {
    color: colors.light.navy,
  },
  roleSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: colors.light.gold,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.light.gold,
  },
  actions: {
    gap: 12,
  },
  continueBtn: {
    backgroundColor: colors.light.navy,
    borderRadius: 16,
    paddingVertical: 17,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  continueBtnDisabled: { opacity: 0.4 },
  continueBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "#fff",
  },
  loginBtn: {
    alignItems: "center",
    paddingVertical: 14,
  },
  loginBtnText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 15,
    color: colors.light.gold,
  },
});
