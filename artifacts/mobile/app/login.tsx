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

  const handleLogin = async () => {
    if (!phone.trim()) return setError("أدخل رقم الجوال");
    setError("");
    setLoading(true);
    const user = await login(phone.trim(), password);
    setLoading(false);
    if (!user) {
      setError("رقم الجوال غير مسجل. تحقق من البيانات وحاول مجدداً.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (user.type === "driver") {
      router.replace("/(driver-tabs)");
    } else {
      router.replace("/(tabs)");
    }
  };

  const demoLogin = async (phone: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    const user = await login(phone, "");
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
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === "web" ? 60 : insets.top + 20,
            paddingBottom: insets.bottom + 40,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Feather name="truck" size={28} color={colors.light.gold} />
          </View>
          <Text style={styles.title}>أهلاً بعودتك!</Text>
          <Text style={styles.subtitle}>سجّل دخولك للمتابعة</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>رقم الجوال</Text>
            <View style={styles.inputBox}>
              <Feather name="phone" size={16} color={colors.light.mutedForeground} />
              <TextInput
                style={styles.input}
                placeholder="77xxxxxxx"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>كلمة المرور</Text>
            <View style={styles.inputBox}>
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Feather
                  name={showPw ? "eye-off" : "eye"}
                  size={16}
                  color={colors.light.mutedForeground}
                />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
              />
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={14} color="#991B1B" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.loginBtnText}>
              {loading ? "جاري التحقق..." : "تسجيل الدخول"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Demo Accounts */}
        <View style={styles.demoSection}>
          <Text style={styles.demoTitle}>حسابات تجريبية للمعاينة</Text>
          <TouchableOpacity
            style={styles.demoCard}
            onPress={() => demoLogin("777123456")}
            activeOpacity={0.7}
          >
            <Feather name="user" size={16} color={colors.light.navy} />
            <View style={styles.demoInfo}>
              <Text style={styles.demoName}>أحمد علي الشرجبي</Text>
              <Text style={styles.demoRole}>عميل • 777123456</Text>
            </View>
            <Feather name="log-in" size={16} color={colors.light.gold} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.demoCard}
            onPress={() => demoLogin("777654321")}
            activeOpacity={0.7}
          >
            <Feather name="truck" size={16} color={colors.light.navy} />
            <View style={styles.demoInfo}>
              <Text style={styles.demoName}>محمد حسين الحمدي</Text>
              <Text style={styles.demoRole}>وكيل قاطرة • 777654321</Text>
            </View>
            <Feather name="log-in" size={16} color={colors.light.gold} />
          </TouchableOpacity>
        </View>

        {/* Register Link */}
        <TouchableOpacity
          style={styles.registerLink}
          onPress={() => router.push("/onboarding")}
        >
          <Text style={styles.registerLinkText}>
            لا تمتلك حساباً؟{" "}
            <Text style={{ color: colors.light.gold, fontFamily: "Cairo_700Bold" }}>
              إنشاء حساب جديد
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.background },
  content: { paddingHorizontal: 24, gap: 0 },
  backBtn: { marginBottom: 20, alignSelf: "flex-end" },
  header: {
    alignItems: "center",
    gap: 10,
    marginBottom: 32,
  },
  logoBox: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.foreground,
  },
  subtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  form: { gap: 16, marginBottom: 28 },
  field: { gap: 8 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  inputBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 2,
    gap: 10,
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
    borderRadius: 10,
  },
  errorText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: "#991B1B",
    textAlign: "right",
    flex: 1,
    lineHeight: 20,
  },
  loginBtn: {
    backgroundColor: colors.light.navy,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 4,
  },
  loginBtnDisabled: { opacity: 0.5 },
  loginBtnText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: "#fff",
  },
  demoSection: {
    gap: 10,
    marginBottom: 24,
  },
  demoTitle: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
    marginBottom: 4,
  },
  demoCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  demoInfo: { flex: 1, gap: 2 },
  demoName: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  demoRole: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  registerLink: {
    alignItems: "center",
    paddingVertical: 8,
  },
  registerLinkText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
});
