import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { Shipment, ShipmentStatus, useApp } from "@/context/AppContext";
import { StatusBadge } from "@/components/StatusBadge";

// مراحل الطرود — موظف المكتب يغير الحالات
const PARCEL_ACTIONS: Partial<Record<ShipmentStatus, { label: string; next: ShipmentStatus; color: string; confirm: string }>> = {
  confirmed:  { label: "تم استلام الطرد 📥",          next: "packed",     color: "#2563EB", confirm: "تأكيد: تم استلام الطرد في مكتب البرق؟" },
  packed:     { label: "تم التعبئة — بدء الشحن 🚛",   next: "in_transit", color: "#7C3AED", confirm: "تأكيد: تم تعبئة الطرد وسلّمته لصاحب الباص؟" },
  in_transit: { label: "تم الاستلام بالمكتب ✓",        next: "arriving",   color: "#059669", confirm: "تأكيد: وصل الطرد لمكتب الوكيل في الوجهة؟" },
  arriving:   { label: "قيد الوصول — جاهز للاستلام 📦", next: "delivered",  color: "#0F766E", confirm: "تأكيد: تم إشعار المستلم وهو جاهز للاستلام؟" },
};

// مراحل الديانات — 7 مراحل كاملة
const TRANSPORT_ACTIONS: Partial<Record<ShipmentStatus, { label: string; next: ShipmentStatus; color: string; confirm: string }>> = {
  confirmed:            { label: "تحركت نحو التحميل ⬅️",   next: "in_transit",          color: "#2563EB", confirm: "تأكيد: بدأت بالتحرك نحو موقع التحميل؟" },
  in_transit:           { label: "اقتربت من الموقع ⚡",     next: "approaching",         color: "#D97706", confirm: "تأكيد: أصبحت قريباً من موقع التحميل؟" },
  approaching:          { label: "وصلت لموقع التحميل 🎯",   next: "arriving",            color: "#9333EA", confirm: "تأكيد: وصلت لموقع التحميل؟" },
  arriving:             { label: "تم التحميل — تحركت 📦",   next: "loaded",              color: "#EA580C", confirm: "تأكيد: تم تحميل البضاعة والآن تتحرك للوجهة؟" },
  loaded:               { label: "في الطريق للوجهة 🚛",     next: "on_the_way",          color: "#0284C7", confirm: "تأكيد: الديانة في الطريق للوجهة الآن؟" },
  on_the_way:           { label: "وصلت للوجهة 📍",          next: "destination_reached", color: "#059669", confirm: "تأكيد: وصلت للوجهة؟" },
  destination_reached:  { label: "تم التسليم ✅",           next: "delivered",           color: "#065F46", confirm: "تأكيد: تم تسليم الحمولة بالكامل للزبون؟" },
};

export default function DriverActiveScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, shipments, driverUpdateStatus } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const myOrders = shipments.filter((s) => s.driverId === currentUser?.id);
  const [mapOrderId, setMapOrderId] = useState<string | null>(null);

  const handleStatusAction = (
    item: Shipment,
    action: { label: string; next: ShipmentStatus; color: string; confirm: string }
  ) => {
    Alert.alert("تحديث الحالة", action.confirm, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "نعم، تأكيد",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          driverUpdateStatus(item.id, action.next);
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Shipment }) => {
    const isParcel = item.type === "parcel";
    const actionMap = isParcel ? PARCEL_ACTIONS : TRANSPORT_ACTIONS;
    const action = actionMap[item.status];

    const canChat =
      item.status !== "pending_driver" &&
      item.status !== "cancelled" &&
      item.status !== "delivered";

    const needsPrice = item.status === "driver_accepted";
    const isTransportInProgress = !isParcel && (
      item.status === "in_transit" ||
      item.status === "approaching" ||
      item.status === "arriving" ||
      item.status === "loaded" ||
      item.status === "on_the_way" ||
      item.status === "destination_reached"
    );

    return (
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.cardTop}>
          <StatusBadge status={item.status} small />
          <View style={styles.cardTopRight}>
            <Text style={styles.code}>{item.trackingCode}</Text>
            <View style={[styles.typePill, isParcel ? styles.typePillParcel : styles.typePillTransport]}>
              <Text style={[styles.typeText, isParcel ? styles.typeTextParcel : styles.typeTextTransport]}>
                {isParcel ? "طرد 📦" : "ديانة 🚛"}
              </Text>
            </View>
          </View>
        </View>

        {/* Route */}
        <View style={styles.route}>
          <Text style={styles.routePlace} numberOfLines={1}>{item.to}</Text>
          <Feather name="arrow-left" size={14} color={colors.light.mutedForeground} />
          <Text style={[styles.routePlace, styles.routeFrom]} numberOfLines={1}>{item.from}</Text>
        </View>

        {/* Parcel recipient */}
        {isParcel && item.recipientName && (
          <View style={styles.recipientRow}>
            <Feather name="user" size={13} color={colors.light.mutedForeground} />
            <Text style={styles.recipientText}>
              المستلم: {item.recipientName} — {item.recipientPhone}
            </Text>
          </View>
        )}

        {/* Weight */}
        {item.weight != null && (
          <View style={styles.recipientRow}>
            <Feather name="bar-chart-2" size={13} color={colors.light.mutedForeground} />
            <Text style={styles.recipientText}>الوزن: {item.weight} كغ</Text>
          </View>
        )}

        {/* Price */}
        {item.price != null && (
          <View style={styles.priceRow}>
            <Text style={styles.priceAmount}>{item.price.toLocaleString()} ر.ي</Text>
            <Text style={styles.priceLabel}>السعر المتفق عليه</Text>
          </View>
        )}
        {item.netAmount != null && (
          <View style={styles.netRow}>
            <Text style={styles.netAmount}>صافيك: {item.netAmount.toLocaleString()} ر.ي</Text>
            <Text style={styles.commissionText}>(بعد عمولة البرق {item.commission?.toLocaleString()} ر.ي)</Text>
          </View>
        )}

        {/* ── ONE-TAP STATUS ACTION BUTTON ── */}
        {action && (
          <TouchableOpacity
            style={[styles.actionStatusBtn, { backgroundColor: action.color }]}
            onPress={() => handleStatusAction(item, action)}
            activeOpacity={0.8}
          >
            <Text style={styles.actionStatusBtnText}>{action.label}</Text>
            <Feather name="chevron-left" size={18} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Live Map for transport in progress */}
        {isTransportInProgress && (
          <TouchableOpacity
            style={styles.mapBtn}
            onPress={() => setMapOrderId(item.id)}
            activeOpacity={0.8}
          >
            <Feather name="map-pin" size={16} color={colors.light.navy} />
            <Text style={styles.mapBtnText}>الخريطة الحية 🗺️</Text>
          </TouchableOpacity>
        )}

        {/* Secondary actions */}
        <View style={styles.secondaryActions}>
          {canChat && (
            <TouchableOpacity
              style={styles.chatBtn}
              onPress={() => router.push({ pathname: "/chat", params: { orderId: item.id } })}
              activeOpacity={0.8}
            >
              <Feather name="message-circle" size={16} color={colors.light.navy} />
              <Text style={styles.chatBtnText}>الدردشة</Text>
            </TouchableOpacity>
          )}
          {needsPrice && (
            <TouchableOpacity
              style={styles.priceBtn}
              onPress={() => router.push({ pathname: "/set-price", params: { id: item.id } })}
              activeOpacity={0.8}
            >
              <Feather name="tag" size={16} color="#fff" />
              <Text style={styles.priceBtnText}>إرسال التسعيرة</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <>
      <View style={[styles.container, { paddingTop: topPadding + 16 }]}>
        <View style={styles.header}>
          <Text style={styles.title}>طلباتي النشطة</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{myOrders.length}</Text>
          </View>
        </View>

        <FlatList
          data={myOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="truck" size={46} color={colors.light.border} />
              <Text style={styles.emptyTitle}>لا توجد طلبات نشطة</Text>
              <Text style={styles.emptySub}>اقبل طلباً من قائمة الطلبات المتاحة للبدء</Text>
            </View>
          }
        />
      </View>

      {/* Live Map Modal */}
      <Modal visible={!!mapOrderId} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.mapModal, { paddingTop: Platform.OS === "web" ? 40 : insets.top || 20 }]}>
          <View style={styles.mapHeader}>
            <TouchableOpacity onPress={() => setMapOrderId(null)}>
              <Feather name="x" size={22} color={colors.light.foreground} />
            </TouchableOpacity>
            <Text style={styles.mapTitle}>موقع الديانة الحي 🗺️</Text>
            <View style={{ width: 22 }} />
          </View>

          <View style={styles.mapContainer}>
            <View style={styles.mapPlaceholder}>
              <View style={styles.mapGrid}>
                {Array.from({ length: 16 }).map((_, i) => (
                  <View key={i} style={styles.mapGridCell} />
                ))}
              </View>
              {/* Animated truck marker */}
              <View style={styles.truckMarker}>
                <View style={styles.truckMarkerDot}>
                  <Text style={{ fontSize: 22 }}>🚛</Text>
                </View>
                <View style={styles.truckMarkerRing} />
              </View>
              <View style={[styles.destMarker, { bottom: 80, left: 60 }]}>
                <Feather name="map-pin" size={28} color="#E03C31" />
              </View>
              <View style={styles.mapRoute} />

              {/* Route labels */}
              <View style={styles.mapFromLabel}>
                <Text style={styles.mapLabelText}>موقع التحميل</Text>
              </View>
              <View style={styles.mapToLabel}>
                <Text style={styles.mapLabelText}>الوجهة</Text>
              </View>
            </View>

            <View style={styles.mapInfo}>
              <View style={styles.mapInfoRow}>
                <View style={styles.mapInfoDot} />
                <Text style={styles.mapInfoText}>الديانة في الطريق — يُحدَّث كل 30 ثانية</Text>
              </View>
              <Text style={styles.mapETA}>⏱ الوقت المتوقع للوصول: ساعتان تقريباً</Text>
              <Text style={styles.mapCoords}>15.3694° N, 44.1910° E — صنعاء</Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: { flexDirection: "row-reverse", alignItems: "center", gap: 10, paddingHorizontal: 20, marginBottom: 16 },
  title: { fontFamily: "Cairo_700Bold", fontSize: 24, color: colors.light.foreground, textAlign: "right" },
  countBadge: { backgroundColor: colors.light.navy, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2, minWidth: 28, alignItems: "center" },
  countText: { fontFamily: "Cairo_700Bold", fontSize: 13, color: "#fff" },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  card: { backgroundColor: colors.light.card, borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.light.border },
  cardTop: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  cardTopRight: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  code: { fontFamily: "Cairo_600SemiBold", fontSize: 13, color: colors.light.mutedForeground },
  typePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  typePillParcel: { backgroundColor: "#DBEAFE" },
  typePillTransport: { backgroundColor: colors.light.goldLight },
  typeText: { fontFamily: "Cairo_600SemiBold", fontSize: 11 },
  typeTextParcel: { color: "#1E40AF" },
  typeTextTransport: { color: colors.light.navy },
  route: { flexDirection: "row-reverse", alignItems: "center", gap: 8, backgroundColor: colors.light.muted, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10 },
  routePlace: { fontFamily: "Cairo_600SemiBold", fontSize: 15, color: colors.light.foreground, flex: 1, textAlign: "right" },
  routeFrom: { fontFamily: "Cairo_400Regular", color: colors.light.mutedForeground },
  recipientRow: { flexDirection: "row-reverse", alignItems: "center", gap: 6, paddingHorizontal: 2 },
  recipientText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "right" },
  priceRow: { flexDirection: "row-reverse", alignItems: "baseline", gap: 8, paddingHorizontal: 4 },
  priceLabel: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground },
  priceAmount: { fontFamily: "Cairo_700Bold", fontSize: 20, color: colors.light.navy },
  netRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 4, flexWrap: "wrap" },
  netAmount: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#10B981" },
  commissionText: { fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground },
  actionStatusBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  actionStatusBtnText: { fontFamily: "Cairo_700Bold", fontSize: 15, color: "#fff" },
  mapBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.light.goldLight,
    borderRadius: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  mapBtnText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.navy },
  secondaryActions: { flexDirection: "row-reverse", gap: 10 },
  chatBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.light.muted, borderRadius: 12, paddingVertical: 11, borderWidth: 1, borderColor: colors.light.border },
  chatBtnText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: colors.light.navy },
  priceBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.light.navy, borderRadius: 12, paddingVertical: 11 },
  priceBtnText: { fontFamily: "Cairo_600SemiBold", fontSize: 14, color: "#fff" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12, paddingHorizontal: 30 },
  emptyTitle: { fontFamily: "Cairo_700Bold", fontSize: 18, color: colors.light.foreground, textAlign: "center" },
  emptySub: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground, textAlign: "center", lineHeight: 22 },
  // Map Modal
  mapModal: { flex: 1, backgroundColor: colors.light.background },
  mapHeader: { flexDirection: "row-reverse", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.light.border },
  mapTitle: { flex: 1, fontFamily: "Cairo_700Bold", fontSize: 18, color: colors.light.foreground, textAlign: "center" },
  mapContainer: { flex: 1, gap: 0 },
  mapPlaceholder: { flex: 1, backgroundColor: "#E8F0E0", margin: 16, borderRadius: 20, overflow: "hidden", position: "relative" },
  mapGrid: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, flexDirection: "row", flexWrap: "wrap" },
  mapGridCell: { width: "25%", borderWidth: 0.5, borderColor: "rgba(0,0,0,0.05)" },
  truckMarker: { position: "absolute", top: "40%", right: "45%", alignItems: "center" },
  truckMarkerDot: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  truckMarkerRing: { position: "absolute", width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: "rgba(26,39,68,0.3)", top: -8, left: -8 },
  destMarker: { position: "absolute" },
  mapRoute: { position: "absolute", top: "43%", right: "20%", width: "35%", height: 3, backgroundColor: colors.light.navy, opacity: 0.4, borderRadius: 2 },
  mapFromLabel: { position: "absolute", top: 20, right: 20, backgroundColor: "rgba(255,255,255,0.85)", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  mapToLabel: { position: "absolute", bottom: 90, left: 50, backgroundColor: "rgba(255,255,255,0.85)", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  mapLabelText: { fontFamily: "Cairo_600SemiBold", fontSize: 11, color: colors.light.navy },
  mapInfo: { backgroundColor: colors.light.card, margin: 16, marginTop: 0, borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.light.border },
  mapInfoRow: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  mapInfoDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#10B981" },
  mapInfoText: { fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.foreground, flex: 1, textAlign: "right" },
  mapETA: { fontFamily: "Cairo_700Bold", fontSize: 15, color: colors.light.navy, textAlign: "right" },
  mapCoords: { fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground, textAlign: "right" },
});
