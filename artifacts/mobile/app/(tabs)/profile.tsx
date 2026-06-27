import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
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
import { useApp } from "@/context/AppContext";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, updateCurrentUser, logout, shipments } = useApp();
  const [editing, setEditing] = useState(false);
  // Name is NOT editable — we only allow phone, email, governorate
  const [draftPhone, setDraftPhone] = useState(currentUser?.phone ?? "");
  const [draftEmail, setDraftEmail] = useState(currentUser?.email ?? "");
  const [draftGov, setDraftGov] = useState(currentUser?.governorate ?? "");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const myShipments = shipments.filter((s) => s.customerId === currentUser?.id);
  const delivered = myShipments.filter((s) => s.status === "delivered").length;
  const active = myShipments.filter(
    (s) => s.status !== "delivered" && s.status !== "cancelled"
  ).length;

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateCurrentUser({
      phone: draftPhone,
      email: draftEmail,
      governorate: draftGov,
    });
    setEditing(false);
  };

  const handleLogout = () => {
    logout();
    router.replace("/onboarding");
  };

  const openEdit = () => {
    setDraftPhone(currentUser?.phone ?? "");
    setDraftEmail(currentUser?.email ?? "");
    setDraftGov(currentUser?.governorate ?? "");
    setEditing(true);
  };

  const menuItems = [
    { icon: "help-circle" as const, label: "الدعم والمساعدة", onPress: () => {} },
    { icon: "info" as const, label: "عن التطبيق", onPress: () => {} },
    { icon: "star" as const, label: "قيّم التطبيق", onPress: () => {} },
    { icon: "share-2" as const, label: "شارك التطبيق", onPress: () => {} },
  ];

  if (!currentUser) return null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>حسابي</Text>

      <View style={styles.profileCard}>
        <TouchableOpacity style={styles.editBtn} onPress={openEdit}>
          <Feather name="edit-2" size={16} color={colors.light.navy} />
        </TouchableOpacity>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{currentUser.name.charAt(0)}</Text>
        </View>
        <Text style={styles.name}>{currentUser.name}</Text>
        <View style={styles.infoRow}>
          <Feather name="map-pin" size={14} color="rgba(255,255,255,0.6)" />
          <Text style={styles.infoText}>{currentUser.governorate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Feather name="phone" size={14} color="rgba(255,255,255,0.6)" />
          <Text style={styles.infoText}>{currentUser.phone}</Text>
        </View>
        <View style={styles.infoRow}>
          <Feather name="mail" size={14} color="rgba(255,255,255,0.6)" />
          <Text style={styles.infoText}>{currentUser.email}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Feather name="package" size={18} color={colors.light.gold} />
          <Text style={styles.statNum}>{myShipments.length}</Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={[styles.statCard, { flex: 1.2 }]}>
          <Feather name="shield" size={18} color={colors.light.success} />
          <Text style={styles.statNum}>100%</Text>
          <Text style={styles.statLabel}>نسبة الأمان</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="check-circle" size={18} color={colors.light.success} />
          <Text style={styles.statNum}>{delivered}</Text>
          <Text style={styles.statLabel}>مكتملة</Text>
        </View>
      </View>

      <View style={styles.verifiedCard}>
        <View style={styles.verifiedText}>
          <Text style={styles.verifiedTitle}>عميل موثق ✓</Text>
          <Text style={styles.verifiedSub}>
            حسابك محمي ومعتمد بضمانة واصِل الكاملة
          </Text>
        </View>
        <View style={styles.verifiedIcon}>
          <Feather name="shield" size={28} color={colors.light.gold} />
        </View>
      </View>

      <View style={styles.menu}>
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={[styles.menuItem, idx < menuItems.length - 1 && styles.menuItemBorder]}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <Feather name="chevron-left" size={18} color={colors.light.mutedForeground} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <View style={styles.menuIcon}>
              <Feather name={item.icon} size={18} color={colors.light.navy} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
        <Feather name="log-out" size={18} color="#991B1B" />
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>واصِل © 2024 • صنعاء - شارع حدة</Text>

      {/* Edit Modal — Name is LOCKED */}
      <Modal visible={editing} animationType="slide" presentationStyle="pageSheet">
        <View
          style={[
            styles.modal,
            { paddingTop: Platform.OS === "web" ? 40 : insets.top || 20 },
          ]}
        >
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setEditing(false)}>
              <Feather name="x" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>تعديل البيانات</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveBtn}>حفظ</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
            {/* Name — LOCKED (read-only) */}
            <View style={styles.field}>
              <View style={styles.fieldLabelRow}>
                <View style={styles.lockBadge}>
                  <Feather name="lock" size={11} color="#fff" />
                  <Text style={styles.lockBadgeText}>مقفل</Text>
                </View>
                <Text style={styles.fieldLabel}>الاسم الكامل</Text>
              </View>
              <View style={styles.lockedInput}>
                <Feather name="lock" size={14} color={colors.light.mutedForeground} />
                <Text style={styles.lockedInputText}>{currentUser.name}</Text>
              </View>
              <Text style={styles.lockedNote}>
                الاسم لا يمكن تغييره بعد إنشاء الحساب. تواصل مع الدعم إن احتجت تعديله.
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>رقم الهاتف</Text>
              <TextInput
                style={styles.fieldInput}
                value={draftPhone}
                onChangeText={setDraftPhone}
                keyboardType="phone-pad"
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>البريد الإلكتروني</Text>
              <TextInput
                style={styles.fieldInput}
                value={draftEmail}
                onChangeText={setDraftEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>المحافظة</Text>
              <GovernorateSelector value={draftGov} onChange={setDraftGov} />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.background },
  content: { paddingHorizontal: 20, gap: 14 },
  pageTitle: { fontFamily: "Cairo_700Bold", fontSize: 26, color: colors.light.foreground, textAlign: "right" },
  profileCard: { backgroundColor: colors.light.navy, borderRadius: 20, padding: 24, alignItems: "center", gap: 8, position: "relative" },
  editBtn: { position: "absolute", top: 16, left: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.light.gold, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatarText: { fontFamily: "Cairo_700Bold", fontSize: 32, color: colors.light.navy },
  name: { fontFamily: "Cairo_700Bold", fontSize: 20, color: "#fff", textAlign: "center" },
  infoRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  infoText: { fontFamily: "Cairo_400Regular", fontSize: 14, color: "rgba(255,255,255,0.75)" },
  statsRow: { flexDirection: "row-reverse", gap: 10 },
  statCard: { flex: 1, backgroundColor: colors.light.card, borderRadius: 14, padding: 14, alignItems: "center", gap: 4, borderWidth: 1, borderColor: colors.light.border },
  statNum: { fontFamily: "Cairo_700Bold", fontSize: 24, color: colors.light.navy },
  statLabel: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground, textAlign: "center" },
  verifiedCard: { backgroundColor: colors.light.goldLight, borderRadius: 14, padding: 16, flexDirection: "row-reverse", alignItems: "center", gap: 12, borderWidth: 1, borderColor: colors.light.gold },
  verifiedText: { flex: 1, gap: 4 },
  verifiedTitle: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy, textAlign: "right" },
  verifiedSub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "right", lineHeight: 20 },
  verifiedIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(232,160,32,0.15)", alignItems: "center", justifyContent: "center" },
  menu: { backgroundColor: colors.light.card, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: colors.light.border },
  menuItem: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: colors.light.border },
  menuIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.light.goldLight, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontFamily: "Cairo_500Medium", fontSize: 15, color: colors.light.foreground, textAlign: "right" },
  logoutBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: "#FEE2E2", borderRadius: 14, paddingVertical: 16 },
  logoutText: { fontFamily: "Cairo_600SemiBold", fontSize: 16, color: "#991B1B" },
  footer: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "center" },
  modal: { flex: 1, backgroundColor: colors.light.background },
  modalHeader: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.light.border },
  modalTitle: { flex: 1, fontFamily: "Cairo_700Bold", fontSize: 18, color: colors.light.foreground, textAlign: "center" },
  saveBtn: { fontFamily: "Cairo_700Bold", fontSize: 16, color: colors.light.gold },
  field: { gap: 8 },
  fieldLabelRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  fieldLabel: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.foreground, textAlign: "right" },
  lockBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 3, backgroundColor: "#6B7280", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  lockBadgeText: { fontFamily: "Cairo_600SemiBold", fontSize: 10, color: "#fff" },
  lockedInput: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.light.muted,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  lockedInputText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.mutedForeground,
    flex: 1,
    textAlign: "right",
  },
  lockedNote: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 18,
  },
  fieldInput: {
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.light.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
  },
});
