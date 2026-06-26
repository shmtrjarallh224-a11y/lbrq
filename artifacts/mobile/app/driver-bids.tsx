import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { BidCard } from "@/components/BidCard";

export default function DriverBidsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments, acceptBid } = useApp();

  const shipment = shipments.find((s) => s.id === id);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment || !shipment.bids) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>لا توجد عروض حالياً</Text>
        </View>
      </View>
    );
  }

  const handleAccept = (bidId: string) => {
    acceptBid(id!, bidId);
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>عروض السائقين</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Info Bar */}
      <View style={styles.infoBar}>
        <View style={styles.routeInfo}>
          <Text style={styles.routeText} numberOfLines={1}>
            {shipment.from} ← {shipment.to}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{shipment.bids.length} عروض</Text>
        </View>
      </View>

      <View style={styles.notice}>
        <Feather name="info" size={14} color={colors.light.gold} />
        <Text style={styles.noticeText}>
          جميع السائقين موثقون بضمانات كاملة. اختر العرض المناسب لك
        </Text>
      </View>

      <FlatList
        data={shipment.bids}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BidCard bid={item} onAccept={() => handleAccept(item.id)} />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 40 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  infoBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 10,
  },
  routeInfo: { flex: 1 },
  routeText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
  },
  countBadge: {
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  countText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 13,
    color: colors.light.navy,
  },
  notice: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: colors.light.goldLight,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  noticeText: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.navy,
    textAlign: "right",
    lineHeight: 20,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontFamily: "Cairo_600SemiBold",
    fontSize: 16,
    color: colors.light.mutedForeground,
  },
});
