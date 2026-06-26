import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";

export const GOVERNORATES = [
  "أمانة العاصمة",
  "صنعاء",
  "عدن",
  "تعز",
  "الحديدة",
  "إب",
  "حجة",
  "ذمار",
  "المحويت",
  "ريمة",
  "مأرب",
  "البيضاء",
  "الجوف",
  "حضرموت",
  "المهرة",
  "شبوة",
  "لحج",
  "أبين",
  "الضالع",
  "عمران",
  "صعدة",
  "سقطرى",
];

interface GovernorateSelectorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  excludeValue?: string;
}

export function GovernorateSelector({
  value,
  onChange,
  placeholder = "اختر المحافظة",
  excludeValue,
}: GovernorateSelectorProps) {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const insets = useSafeAreaInsets();

  const filtered = GOVERNORATES.filter(
    (g) => g.includes(search) && g !== excludeValue
  );

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Feather
          name="chevron-down"
          size={18}
          color={colors.light.mutedForeground}
        />
        <Text
          style={[styles.triggerText, !value && { color: colors.light.mutedForeground }]}
        >
          {value || placeholder}
        </Text>
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View
          style={[
            styles.modal,
            { paddingTop: Platform.OS === "web" ? 40 : insets.top || 20 },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Feather name="x" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.title}>اختر المحافظة</Text>
            <View style={{ width: 22 }} />
          </View>

          <View style={styles.searchBox}>
            <Feather name="search" size={16} color={colors.light.mutedForeground} />
            <TextInput
              style={styles.searchInput}
              placeholder="ابحث عن محافظة..."
              value={search}
              onChangeText={setSearch}
              textAlign="right"
              placeholderTextColor={colors.light.mutedForeground}
            />
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.item, item === value && styles.itemSelected]}
                onPress={() => {
                  onChange(item);
                  setVisible(false);
                  setSearch("");
                }}
              >
                <Text
                  style={[
                    styles.itemText,
                    item === value && styles.itemTextSelected,
                  ]}
                >
                  {item}
                </Text>
                {item === value && (
                  <Feather name="check" size={16} color={colors.light.gold} />
                )}
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.input,
    borderRadius: colors.radius,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  triggerText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  modal: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  title: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  searchBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    margin: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.light.card,
    borderRadius: colors.radius,
    borderWidth: 1,
    borderColor: colors.light.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
  },
  item: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  itemSelected: {
    backgroundColor: colors.light.goldLight,
  },
  itemText: {
    flex: 1,
    fontFamily: "Cairo_500Medium",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  itemTextSelected: {
    color: colors.light.gold,
    fontFamily: "Cairo_700Bold",
  },
  separator: {
    height: 1,
    backgroundColor: colors.light.border,
    marginHorizontal: 20,
  },
});
