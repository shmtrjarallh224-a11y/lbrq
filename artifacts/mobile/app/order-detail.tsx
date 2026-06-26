import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { StatusBadge } from "@/components/StatusBadge";
import { TrackingTimeline } from "@/components/TrackingTimeline";

const VEHICLE_LABELS: Record<string, string> = {
  trailer: "قاطرة",
  large_truck: "شاحنة كبيرة",
  medium_truck: "شاحنة متوسطة",
  pickup: "ديانة",
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { shipments } = useApp();

  const shipment = shipments.find((s) => s.id === id);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!shipment) {
    return (
      <View style={[styles.container, { paddingTop: topPadding }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>لم يتم العثور على الطلب</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.light.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Card */}
        <View style={styles.topCard}>
          <View style={styles.topRow}>
            <StatusBadge status={shipment.status} />
            <View style={styles.typeTag}>
              <Feather
                name={shipment.type === "transport" ? "truck" : "package"}
                size={13}
                color={colors.light.mutedForeground}
              />
              <Text style={styles.typeText}>
                {shipment.type === "transport" ? "نقلة كاملة" : "طرد"}
              </Text>
            </View>
          </View>
          <Text style={styles.trackingCode}>{shipment.trackingCode}</Text>

          {/* Route */}
          <View style={styles.routeBox}>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: colors.light.gold }]} />
              <View style={styles.routeDetails}>
                <Text style={styles.routeRole}>من</Text>
                <Text style={styles.routePlace}>{shipment.from}</Text>
              </View>
            </View>
            <View style={styles.routeDivider}>
              <View style={styles.routeLine} />
              <Feather name="arrow-down" size={14} color={colors.light.mutedForeground} />
              <View style={styles.routeLine} />
            </View>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: colors.light.success }]} />
              <View style={styles.routeDetails}>
                <Text style={styles.routeRole}>إلى</Text>
                <Text style={styles.routePlace}>{shipment.to}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>تفاصيل الشحنة</Text>
          <View style={styles.detailsList}>
            {shipment.vehicleType && (
              <View style={styles.detailRow}>
                <Text style={styles.detailVal}>{VEHICLE_LABELS[shipment.vehicleType]}</Text>
                <Text style={styles.detailKey}>المركبة</Text>
              </View>
            )}
            {shipment.weight && (
              <View style={styles.detailRow}>
                <Text style={styles.detailVal}>{shipment.weight} كغ</Text>
                <Text style={styles.detailKey}>الوزن</Text>
              </View>
            )}
            {shipment.cargoDescription && (
              <View style={styles.detailRow}>
                <Text style={styles.detailVal}>{shipment.cargoDescription}</Text>
                <Text style={styles.detailKey}>المحتوى</Text>
              </View>
            )}
            <View style={styles.detailRow}>
              <Text style={styles.detailVal}>{shipment.createdAt}</Text>
              <Text style={styles.detailKey}>تاريخ الطلب</Text>
            </View>
            {shipment.price && (
              <View style={[styles.detailRow, styles.priceDetailRow]}>
                <Text style={styles.priceVal}>
                  {shipment.price.toLocaleString()} ر.ي
                </Text>
                <Text style={styles.detailKey}>السعر</Text>
              </View>
            )}
          </View>
        </View>

        {/* Driver Info */}
        {shipment.driverName && (
          <View style={styles.driverCard}>
            <Text style={styles.cardTitle}>السائق</Text>
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Feather name="user" size={22} color={colors.light.navy} />
              </View>
              <View style={styles.driverInfo}>
                <View style={styles.driverNameRow}>
                  {shipment.isVerifiedDriver && (
                    <Feather name="shield" size={13} color={colors.light.success} />
                  )}
                  <Text style={styles.driverName}>{shipment.driverName}</Text>
                </View>
                {shipment.driverPhone && (
                  <Text style={styles.driverPhone}>{shipment.driverPhone}</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Bids CTA */}
        {shipment.status === "bidding" && shipment.bids && shipment.bids.length > 0 && (
          <TouchableOpacity
            style={styles.bidsBtn}
            onPress={() =>
              router.push({ pathname: "/driver-bids", params: { id: shipment.id } })
            }
            activeOpacity={0.8}
          >
            <Feather name="chevron-left" size={20} color="#fff" />
            <Text style={styles.bidsBtnText}>
              عرض عروض السائقين ({shipment.bids.length})
            </Text>
            <View style={styles.bidsPulse}>
              <Text style={styles.bidsPulseText}>جديد</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.cardTitle}>مراحل الشحنة</Text>
          <TrackingTimeline events={shipment.timeline} />
        </View>
      </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    gap: 14,
    paddingTop: 4,
  },
  topCard: {
    backgroundColor: colors.light.card,
    borderRadius: 18,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.light.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  typeTag: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.light.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: {
    fontFamily: "Cairo_500Medium",
    fontSize: 12,
    color: colors.light.mutedForeground,
  },
  trackingCode: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.foreground,
    textAlign: "right",
  },
  routeBox: {
    backgroundColor: colors.light.background,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  routePoint: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  routeDetails: { flex: 1, gap: 1 },
  routeRole: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  routePlace: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  routeDivider: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 5,
    gap: 4,
    paddingVertical: 4,
  },
  routeLine: {
    width: 1,
    height: 12,
    backgroundColor: colors.light.border,
  },
  detailsCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  cardTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
    marginBottom: 4,
  },
  detailsList: { gap: 10 },
  detailRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  detailKey: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  detailVal: {
    fontFamily: "Cairo_500Medium",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
    flex: 1,
    paddingRight: 12,
  },
  priceDetailRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  priceVal: {
    fontFamily: "Cairo_700Bold",
    fontSize: 20,
    color: colors.light.navy,
  },
  driverCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  driverRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },
  driverAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  driverInfo: { flex: 1, gap: 4 },
  driverNameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  driverName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 15,
    color: colors.light.foreground,
  },
  driverPhone: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  bidsBtn: {
    backgroundColor: colors.light.gold,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  bidsBtnText: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: "#fff",
    textAlign: "right",
  },
  bidsPulse: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  bidsPulseText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 11,
    color: "#fff",
  },
  timelineCard: {
    backgroundColor: colors.light.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.light.border,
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
