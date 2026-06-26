import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { StatusBadge } from "@/components/StatusBadge";
import { TrackingTimeline } from "@/components/TrackingTimeline";

export default function TrackScreen() {
  const insets = useSafeAreaInsets();
  const { shipments } = useApp();
  const [code, setCode] = useState("");
  const [searched, setSearched] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const found = shipments.find(
    (s) => s.trackingCode.toLowerCase() === code.toLowerCase().trim()
  );

  const handleSearch = () => {
    if (!code.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSearched(true);
  };

  const VEHICLE_LABELS: Record<string, string> = {
    trailer: "قاطرة",
    large_truck: "شاحنة كبيرة",
    medium_truck: "شاحنة متوسطة",
    pickup: "ديانة",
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
          { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>تتبع شحنتك</Text>
        <Text style={styles.pageSubtitle}>
          أدخل رمز التتبع لمعرفة مكان شحنتك بدقة
        </Text>

        {/* Search Box */}
        <View style={styles.searchBox}>
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <Feather name="search" size={18} color="#fff" />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="WS-2024-00123"
            value={code}
            onChangeText={(t) => {
              setCode(t);
              setSearched(false);
            }}
            onSubmitEditing={handleSearch}
            autoCapitalize="none"
            placeholderTextColor={colors.light.mutedForeground}
            textAlign="right"
            returnKeyType="search"
          />
          <Text style={styles.searchLabel}>رمز التتبع</Text>
        </View>

        {/* Hint */}
        {!searched && (
          <View style={styles.hints}>
            <Text style={styles.hintTitle}>طرود نشطة للتجربة:</Text>
            {shipments.slice(0, 2).map((s) => (
              <TouchableOpacity
                key={s.id}
                style={styles.hintItem}
                onPress={() => {
                  setCode(s.trackingCode);
                  setSearched(true);
                }}
              >
                <Feather name="arrow-up-left" size={14} color={colors.light.gold} />
                <Text style={styles.hintCode}>{s.trackingCode}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Result */}
        {searched && !found && (
          <View style={styles.notFound}>
            <Feather name="search" size={44} color={colors.light.border} />
            <Text style={styles.notFoundTitle}>لم يتم العثور على الشحنة</Text>
            <Text style={styles.notFoundSub}>
              تأكد من رمز التتبع وحاول مجدداً
            </Text>
          </View>
        )}

        {searched && found && (
          <View style={styles.result}>
            {/* Result Header */}
            <View style={styles.resultHeader}>
              <StatusBadge status={found.status} />
              <View style={styles.resultMeta}>
                <Text style={styles.resultCode}>{found.trackingCode}</Text>
                <Text style={styles.resultType}>
                  {found.type === "transport" ? "نقلة كاملة" : "طرد"}
                </Text>
              </View>
            </View>

            {/* Route */}
            <View style={styles.routeCard}>
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: colors.light.success }]} />
                <View style={styles.routeInfo}>
                  <Text style={styles.routeLabel}>الوجهة</Text>
                  <Text style={styles.routePlace}>{found.to}</Text>
                </View>
              </View>
              <View style={styles.routeLine} />
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: colors.light.gold }]} />
                <View style={styles.routeInfo}>
                  <Text style={styles.routeLabel}>المصدر</Text>
                  <Text style={styles.routePlace}>{found.from}</Text>
                </View>
              </View>
            </View>

            {/* Extra Info */}
            {(found.weight || found.vehicleType) && (
              <View style={styles.infoRow}>
                {found.weight && (
                  <View style={styles.infoPill}>
                    <Feather name="package" size={13} color={colors.light.mutedForeground} />
                    <Text style={styles.infoPillText}>{found.weight} كغ</Text>
                  </View>
                )}
                {found.vehicleType && (
                  <View style={styles.infoPill}>
                    <Feather name="truck" size={13} color={colors.light.mutedForeground} />
                    <Text style={styles.infoPillText}>{VEHICLE_LABELS[found.vehicleType]}</Text>
                  </View>
                )}
                {found.isVerifiedDriver && (
                  <View style={[styles.infoPill, { backgroundColor: "#D1FAE5" }]}>
                    <Feather name="shield" size={13} color={colors.light.success} />
                    <Text style={[styles.infoPillText, { color: colors.light.success }]}>موثق</Text>
                  </View>
                )}
              </View>
            )}

            {/* Timeline */}
            <View style={styles.timelineSection}>
              <Text style={styles.timelineTitle}>مراحل الشحنة</Text>
              <TrackingTimeline events={found.timeline} />
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.light.background,
  },
  content: {
    paddingHorizontal: 20,
    gap: 0,
  },
  pageTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 26,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 6,
  },
  pageSubtitle: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "right",
    marginBottom: 24,
    lineHeight: 22,
  },
  searchBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: colors.light.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.light.border,
    paddingRight: 14,
    paddingLeft: 6,
    paddingVertical: 6,
    gap: 8,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  searchLabel: {
    display: "none",
  },
  searchInput: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
    paddingVertical: 10,
  },
  searchBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  hints: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  hintTitle: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
  },
  hintItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.light.goldLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  hintCode: {
    fontFamily: "Cairo_500Medium",
    fontSize: 14,
    color: colors.light.navy,
  },
  notFound: {
    alignItems: "center",
    paddingVertical: 50,
    gap: 12,
  },
  notFoundTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
  },
  notFoundSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "center",
  },
  result: {
    gap: 16,
  },
  resultHeader: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  resultMeta: {
    gap: 3,
    alignItems: "flex-end",
  },
  resultCode: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "right",
  },
  resultType: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  routeCard: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 16,
    gap: 0,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  routePoint: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  routeInfo: {
    flex: 1,
    gap: 2,
  },
  routeLabel: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  routePlace: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  routeLine: {
    width: 2,
    height: 16,
    backgroundColor: colors.light.border,
    marginRight: 5,
    alignSelf: "flex-end",
    marginBottom: 0,
  },
  infoRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
  },
  infoPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.light.muted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  infoPillText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  timelineSection: {
    backgroundColor: colors.light.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.light.border,
    gap: 12,
  },
  timelineTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
});
