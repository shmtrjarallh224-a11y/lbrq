import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import colors from "@/constants/colors";
import { VehicleType } from "@/context/AppContext";

interface VehicleOption {
  type: VehicleType;
  label: string;
  subtitle: string;
  icon: string;
  capacity: string;
}

const VEHICLES: VehicleOption[] = [
  {
    type: "trailer",
    label: "قاطرة",
    subtitle: "للحمولات الثقيلة جداً",
    icon: "truck",
    capacity: "أكثر من 20 طن",
  },
  {
    type: "large_truck",
    label: "شاحنة كبيرة",
    subtitle: "للحمولات الكبيرة",
    icon: "truck",
    capacity: "10 - 20 طن",
  },
  {
    type: "medium_truck",
    label: "شاحنة متوسطة",
    subtitle: "للحمولات المتوسطة",
    icon: "truck",
    capacity: "5 - 10 طن",
  },
  {
    type: "pickup",
    label: "ديانة",
    subtitle: "للبضائع الخفيفة والأثاث",
    icon: "truck",
    capacity: "حتى 3 طن",
  },
];

interface VehicleTypeSelectorProps {
  value: VehicleType | null;
  onChange: (type: VehicleType) => void;
}

export function VehicleTypeSelector({ value, onChange }: VehicleTypeSelectorProps) {
  return (
    <View style={styles.container}>
      {VEHICLES.map((v) => {
        const selected = value === v.type;
        return (
          <TouchableOpacity
            key={v.type}
            style={[styles.card, selected && styles.cardSelected]}
            onPress={() => onChange(v.type)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
              <Feather
                name="truck"
                size={22}
                color={selected ? "#fff" : colors.light.mutedForeground}
              />
            </View>
            <View style={styles.info}>
              <Text style={[styles.label, selected && styles.labelSelected]}>
                {v.label}
              </Text>
              <Text style={styles.subtitle}>{v.subtitle}</Text>
              <Text style={styles.capacity}>{v.capacity}</Text>
            </View>
            {selected && (
              <Feather name="check-circle" size={20} color={colors.light.gold} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  card: {
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 14,
    borderRadius: colors.radius,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    backgroundColor: colors.light.card,
    gap: 12,
  },
  cardSelected: {
    borderColor: colors.light.gold,
    backgroundColor: colors.light.goldLight,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.light.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxSelected: {
    backgroundColor: colors.light.navy,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  labelSelected: {
    color: colors.light.navy,
  },
  subtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  capacity: {
    fontFamily: "Cairo_500Medium",
    fontSize: 12,
    color: colors.light.gold,
    textAlign: "right",
  },
});
