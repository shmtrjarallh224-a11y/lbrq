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
import { useApp } from "@/context/AppContext";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useApp();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [pwFocused, setPwFocused] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim()) return setError("أدخل رقم الجوال");
    setError("");
    setLoading(true);
    const user = await login(phone.trim(), password);
    setLoading(false);
    if (!user) {
      setError("رقم الجوال أو كلمة المرور غير صحيحة");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (user.type === "driver") router.replace("/(driver-tabs)");
    else router.replace("/(tabs)");
  };

  const demoLogin = async (ph: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    const user = await login(ph, "");
    setLoading(false);
    if (user?.type === "driver") router.replace("/(driver-tabs)");
    else router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Navy Header ── */}
        <View
          style={[
            styles.header,
            { paddingTop: Platform.OS === "web" ? 60 : insets.top + 24 },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-right" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          <View style={styles.logoRing}>
            <View style={styles.logoInner}>
              <Feather name="zap" size={30} color={colors.light.gold} />
            </View>
          </View>
          <Text style={styles.appName}>البرق</Text>
          <Text style={styles.welcomeText}>أهلاً بعودتك 👋</Text>
          <Text style={styles.subtitle}>سجّل دخولك للمتابعة</Text>
        </View>

        {/* ── White Form Card ── */}
        <View
          style={[
            styles.card,
            { paddingBottom: Platform.OS === "web" ? 40 : insets.bottom + 40 },
          ]}
        >
          {/* Phone */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>رقم الجوال</Text>
            <View style={[styles.inputRow, phoneFocused && styles.inputRowFocused]}>
              <Feather name="phone" size={16} color={phoneFocused ? colors.light.navy : colors.light.mutedForeground} />
              <TextInput
                style={styles.input}
                placeholder="77xxxxxxx"
                value={phone}
                onChangeText={(t) => { setPhone(t); setError(""); }}
                keyboardType="phone-pad"
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
                autoCorrect={false}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>كلمة المرور</Text>
            <View style={[styles.inputRow, pwFocused && styles.inputRowFocused]}>
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Feather
                  name={showPw ? "eye-off" : "eye"}
                  size={16}
                  color={pwFocused ? colors.light.navy : colors.light.mutedForeground}
                />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                value={password}
                onChangeText={(t) => { setPassword(t); setError(""); }}
                secureTextEntry={!showPw}
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
                onFocus={() => setPwFocused(true)}
                onBlur={() => setPwFocused(false)}
              />
            </View>
          </View>

          {/* Error */}
          {error ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={14} color="#B91C1C" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <Text style={styles.loginBtnText}>جاري التحقق...</Text>
            ) : (
              <>
                <Text style={styles.loginBtnText}>تسجيل الدخول</Text>
                <Feather name="arrow-left" size={18} color={colors.light.navy} />
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>أو جرّب حساباً تجريبياً</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Demo Accounts */}
          <TouchableOpacity
            style={styles.demoCard}
            onPress={() => demoLogin("777123456")}
            activeOpacity={0.75}
          >
            <View style={styles.demoIconCustomer}>
              <Feather name="user" size={18} color={colors.light.navy} />
            </View>
            <View style={styles.demoInfo}>
              <Text style={styles.demoName}>أحمد علي الشرجبي</Text>
              <Text style={styles.demoRole}>عميل  •  777123456</Text>
            </View>
            <View style={styles.demoArrow}>
              <Feather name="log-in" size={15} color={colors.light.gold} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.demoCard, styles.demoCardDriver]}
            onPress={() => demoLogin("777654321")}
            activeOpacity={0.75}
          >
            <View style={styles.demoIconDriver}>
              <Feather name="truck" size={18} color="#fff" />
            </View>
            <View style={styles.demoInfo}>
              <Text style={styles.demoName}>محمد حسين الحمدي</Text>
              <Text style={styles.demoRole}>وكيل قاطرة  •  777654321</Text>
            </View>
            <View style={[styles.demoArrow, { backgroundColor: "rgba(232,160,32,0.15)" }]}>
              <Feather name="log-in" size={15} color={colors.light.gold} />
            </View>
          </TouchableOpacity>

          {/* Register Link */}
          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => router.push("/onboarding")}
            activeOpacity={0.7}
          >
            <Text style={styles.registerText}>لا تمتلك حساباً؟  </Text>
            <Text style={styles.registerHighlight}>إنشاء حساب جديد</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.navy },

  /* Navy Header */
  header: {
    backgroundColor: colors.light.navy,
    paddingHorizontal: 24,
    paddingBottom: 48,
    alignItems: "center",
    gap: 8,
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    top: 0,
    right: 24,
    padding: 8,
    marginTop: Platform.OS === "web" ? 60 : 0,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: "rgba(232,160,32,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    marginBottom: 4,
  },
  logoInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "rgba(232,160,32,0.10)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  appName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 30,
    color: "#fff",
    letterSpacing: 2,
  },
  welcomeText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#fff",
  },
  subtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.55)",
  },

  /* White Form Card */
  card: {
    backgroundColor: "#F8F9FC",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 16,
    flex: 1,
  },

  field: { gap: 7 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  inputRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 2,
    gap: 10,
  },
  inputRowFocused: {
    borderColor: colors.light.navy,
    shadowColor: colors.light.navy,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  input: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
    paddingVertical: 13,
  },

  errorBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "#B91C1C",
    textAlign: "right",
    flex: 1,
    lineHeight: 20,
  },

  loginBtn: {
    backgroundColor: colors.light.gold,
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 4,
  },
  loginBtnDisabled: { opacity: 0.5 },
  loginBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: colors.light.navy,
  },

  divider: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.light.border,
  },
  dividerText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
  },

  demoCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  demoCardDriver: {
    backgroundColor: colors.light.navy,
    borderColor: colors.light.navy,
  },
  demoIconCustomer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  demoIconDriver: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.light.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  demoInfo: { flex: 1, gap: 2 },
  demoName: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    textAlign: "right",
    color: colors.light.foreground,
  },
  demoRole: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  demoArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },

  registerLink: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  registerText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  registerHighlight: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.navy,
  },
});
