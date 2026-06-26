import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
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
import { GOVERNORATES, GovernorateSelector } from "@/components/GovernorateSelector";
import { useApp } from "@/context/AppContext";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser, shipments } = useApp();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  const [draftPhone, setDraftPhone] = useState(user.phone);
  const [draftGov, setDraftGov] = useState(user.governorate);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const delivered = shipments.filter((s) => s.status === "delivered").length;
  const active = shipments.filter(
    (s) => s.status !== "delivered" && s.status !== "cancelled"
  ).length;

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateUser({
      name: draftName,
      phone: draftPhone,
      governorate: draftGov,
    });
    setEditing(false);
  };

  const menuItems = [
    { icon: "help-circle", label: "الدعم والمساعدة", onPress: () => {} },
    { icon: "info", label: "عن التطبيق", onPress: () => {} },
    { icon: "star", label: "قيّم التطبيق", onPress: () => {} },
    { icon: "share-2", label: "شارك التطبيق", onPress: () => {} },
  ] as const;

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

      {/* Avatar + Info */}
      <View style={styles.profileCard}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => {
            setDraftName(user.name);
            setDraftPhone(user.phone);
            setDraftGov(user.governorate);
            setEditing(true);
          }}
        >
          <Feather name="edit-2" size={16} color={colors.light.navy} />
        </TouchableOpacity>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.name.charAt(0)}
          </Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <View style={styles.infoRow}>
          <Feather name="map-pin" size={14} color={colors.light.mutedForeground} />
          <Text style={styles.infoText}>{user.governorate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Feather name="phone" size={14} color={colors.light.mutedForeground} />
          <Text style={styles.infoText}>{user.phone}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{shipments.length}</Text>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{active}</Text>
          <Text style={styles.statLabel}>نشطة</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{delivered}</Text>
          <Text style={styles.statLabel}>مكتملة</Text>
        </View>
      </View>

      {/* Verified Badge */}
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

      {/* Menu */}
      <View style={styles.menu}>
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={[
              styles.menuItem,
              idx < menuItems.length - 1 && styles.menuItemBorder,
            ]}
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

      {/* Footer */}
      <Text style={styles.footer}>واصِل © 2024 • صنعاء - شارع حدة</Text>

      {/* Edit Modal */}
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

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 16 }}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>الاسم الكامل</Text>
              <TextInput
                style={styles.fieldInput}
                value={draftName}
                onChangeText={setDraftName}
                textAlign="right"
                placeholderTextColor={colors.light.mutedForeground}
              />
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
              <Text style={styles.fieldLabel}>المحافظة</Text>
              <GovernorateSelector
                value={draftGov}
                onChange={setDraftGov}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.light.background },
  content: { paddingHorizontal: 20, gap: 0 },
  pageTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 20,
  },
  profileCard: {
    backgroundColor: colors.light.navy,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
    position: "relative",
  },
  editBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.light.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 32,
    color: colors.light.navy,
  },
  name: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: "#fff",
    textAlign: "center",
  },
  infoRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
  },
  statsRow: {
    flexDirection: "row-reverse",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  statNum: {
    fontFamily: "Cairo_700Bold",
    fontSize: 24,
    color: colors.light.navy,
  },
  statLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  verifiedCard: {
    backgroundColor: colors.light.goldLight,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.gold,
    marginBottom: 16,
  },
  verifiedText: { flex: 1, gap: 4 },
  verifiedTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.navy,
    textAlign: "right",
  },
  verifiedSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
    lineHeight: 20,
  },
  verifiedIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(232,160,32,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  menu: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.light.border,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontFamily: "Cairo_500Medium",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  footer: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  modal: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  modalHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  modalTitle: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  saveBtn: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.gold,
  },
  field: { gap: 8 },
  fieldLabel: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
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
