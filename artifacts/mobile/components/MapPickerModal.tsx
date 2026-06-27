import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import React, { useRef, useState, useCallback } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import colors from "@/constants/colors";

export interface MapLocation {
  lat: number;
  lng: number;
  displayName: string;
  shortAddress: string;
  city: string;
  governorate: string;
  district: string;
  road: string;
}

interface MapPickerModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
  initialLocation?: { lat: number; lng: number };
}

// ─── Leaflet + OpenStreetMap HTML ────────────────────────────────────────────
const buildMapHtml = (lat: number, lng: number, zoom: number) => `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html,body { height:100%; background:#e8eaed; font-family: Arial, sans-serif; }
    #map { height:100%; }

    #crosshair {
      position:fixed; top:50%; left:50%;
      transform:translate(-50%,-72%);
      z-index:1000; pointer-events:none;
      transition: transform 0.15s ease;
    }
    #crosshair.lifted { transform:translate(-50%,-82%); }

    #search-wrap {
      position:fixed; top:10px; right:10px; left:10px; z-index:1001;
    }
    #search-box {
      display:flex; align-items:center; gap:8px;
      background:#fff; border-radius:12px;
      box-shadow:0 2px 12px rgba(0,0,0,0.18);
      padding:10px 14px;
    }
    #search-input {
      flex:1; border:none; outline:none;
      font-size:14px; direction:rtl; text-align:right;
      background:transparent; color:#1A2744;
    }
    #search-input::placeholder { color:#aaa; }
    #search-btn { background:none; border:none; cursor:pointer; font-size:18px; padding:0; }

    #search-results {
      background:#fff; border-radius:10px; margin-top:6px;
      box-shadow:0 2px 14px rgba(0,0,0,0.14);
      display:none; overflow:hidden; max-height:180px; overflow-y:auto;
    }
    .sr-item {
      padding:11px 14px; border-bottom:1px solid #f2f2f2;
      font-size:13px; direction:rtl; cursor:pointer; color:#222;
      line-height:1.5;
    }
    .sr-item:hover { background:#f8f8f8; }
    .sr-item:last-child { border-bottom:none; }

    #addr-bar {
      position:fixed; bottom:0; left:0; right:0; z-index:1000;
      background:#fff; border-top:1px solid #eee;
      padding:10px 16px 12px;
      font-size:13px; color:#444; text-align:right; direction:rtl;
      line-height:1.6;
    }
    #addr-bar .addr-main { font-weight:bold; color:#1A2744; font-size:14px; }
    #addr-bar .addr-sub  { color:#888; font-size:12px; margin-top:2px; }

    #loading-pill {
      position:fixed; top:70px; left:50%; transform:translateX(-50%);
      z-index:1002; background:rgba(26,39,68,0.82); color:#fff;
      padding:5px 14px; border-radius:20px; font-size:12px;
      display:none; white-space:nowrap;
    }

    .leaflet-control-zoom { margin:10px !important; }
    .leaflet-control-attribution { display:none; }
  </style>
</head>
<body>
  <div id="map"></div>

  <div id="crosshair">
    <svg width="44" height="56" viewBox="0 0 44 56">
      <defs>
        <filter id="sh">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.25)"/>
        </filter>
      </defs>
      <ellipse cx="22" cy="52" rx="7" ry="3.5" fill="rgba(0,0,0,0.18)"/>
      <path d="M22,2 C13,2 6,9 6,18 C6,30 22,50 22,50 C22,50 38,30 38,18 C38,9 31,2 22,2 Z"
            fill="#1A2744" filter="url(#sh)"/>
      <circle cx="22" cy="18" r="8" fill="#E8A020"/>
      <circle cx="22" cy="18" r="4" fill="#fff"/>
    </svg>
  </div>

  <div id="search-wrap">
    <div id="search-box">
      <span style="color:#999;font-size:17px">🔍</span>
      <input id="search-input" type="text" placeholder="ابحث عن موقع..."/>
      <button id="search-btn" onclick="clearSearch()">✕</button>
    </div>
    <div id="search-results"></div>
  </div>

  <div id="loading-pill">جارٍ تحديد العنوان...</div>

  <div id="addr-bar">
    <div class="addr-main">اسحب الخريطة لتحديد الموقع الدقيق</div>
    <div class="addr-sub" id="addr-coords">${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E</div>
  </div>

  <script>
    const DEFAULT = { lat: ${lat}, lng: ${lng} };

    const map = L.map('map', {
      center: [DEFAULT.lat, DEFAULT.lng],
      zoom: ${zoom},
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);

    let revTimer = null;
    let curLat = DEFAULT.lat;
    let curLng = DEFAULT.lng;
    let curData = null;
    const crosshair = document.getElementById('crosshair');
    const addrMain  = document.querySelector('.addr-main');
    const addrCoords = document.getElementById('addr-coords');
    const loading   = document.getElementById('loading-pill');

    map.on('movestart', () => { crosshair.classList.add('lifted'); });
    map.on('moveend', () => {
      crosshair.classList.remove('lifted');
      const c = map.getCenter();
      curLat = c.lat; curLng = c.lng;
      addrCoords.textContent = c.lat.toFixed(5) + '°N, ' + c.lng.toFixed(5) + '°E';
      clearTimeout(revTimer);
      loading.style.display = 'block';
      revTimer = setTimeout(() => reverseGeocode(curLat, curLng), 700);
    });

    function reverseGeocode(lat, lng) {
      fetch('https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lng + '&format=json&accept-language=ar', {
        headers: { 'User-Agent': 'AlBarqApp/1.0' }
      })
      .then(r => r.json())
      .then(d => {
        loading.style.display = 'none';
        const a = d.address || {};
        const city = a.city || a.town || a.village || a.county || '';
        const gov  = a.state || '';
        const dist = a.suburb || a.neighbourhood || a.quarter || '';
        const road = a.road || a.pedestrian || a.path || '';
        const shortAddr = [road, dist, city].filter(Boolean).join('، ')
                       || d.display_name.split(',').slice(0,3).join('،');

        addrMain.textContent = shortAddr;

        curData = {
          type: 'location',
          lat: lat, lng: lng,
          displayName: d.display_name || '',
          shortAddress: shortAddr,
          city: city,
          governorate: gov,
          district: dist,
          road: road,
        };
        postToRN(curData);
      })
      .catch(() => {
        loading.style.display = 'none';
        const fallback = {
          type: 'location',
          lat: lat, lng: lng,
          displayName: lat.toFixed(4) + '°N, ' + lng.toFixed(4) + '°E',
          shortAddress: lat.toFixed(4) + '°N, ' + lng.toFixed(4) + '°E',
          city: '', governorate: '', district: '', road: '',
        };
        curData = fallback;
        postToRN(fallback);
      });
    }

    function postToRN(data) {
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }

    // Messages from React Native
    function handleMsg(e) {
      try {
        const d = JSON.parse(e.data || e.nativeEvent?.data || '{}');
        if (d.type === 'setView') {
          map.setView([d.lat, d.lng], d.zoom || 15, { animate: true });
        }
        if (d.type === 'confirmRequest') {
          postToRN({ type: 'confirmed', location: curData });
        }
      } catch(err) {}
    }
    document.addEventListener('message', handleMsg);
    window.addEventListener('message', handleMsg);

    // Search
    let sTimer = null;
    const sInput   = document.getElementById('search-input');
    const sResults = document.getElementById('search-results');

    sInput.addEventListener('input', function() {
      clearTimeout(sTimer);
      const q = this.value.trim();
      if (q.length < 2) { sResults.style.display='none'; return; }
      sTimer = setTimeout(() => doSearch(q), 600);
    });

    function doSearch(q) {
      fetch('https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(q + ' اليمن') + '&format=json&limit=5&accept-language=ar')
        .then(r => r.json())
        .then(res => {
          if (!res.length) return;
          sResults.innerHTML = '';
          res.forEach(r => {
            const d = document.createElement('div');
            d.className = 'sr-item';
            d.textContent = r.display_name.split(',').slice(0,3).join('،');
            d.onclick = () => {
              map.setView([parseFloat(r.lat), parseFloat(r.lon)], 15, { animate: true });
              sResults.style.display = 'none';
              sInput.value = '';
            };
            sResults.appendChild(d);
          });
          sResults.style.display = 'block';
        });
    }

    function clearSearch() {
      sInput.value = '';
      sResults.style.display = 'none';
    }

    document.addEventListener('click', e => {
      if (!sResults.contains(e.target) && e.target !== sInput) sResults.style.display = 'none';
    });

    // Initial geocode
    setTimeout(() => reverseGeocode(DEFAULT.lat, DEFAULT.lng), 800);
  <\/script>
</body>
</html>
`;

// ─── Component ────────────────────────────────────────────────────────────────

export function MapPickerModal({
  visible,
  title,
  onClose,
  onConfirm,
  initialLocation,
}: MapPickerModalProps) {
  const insets = useSafeAreaInsets();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const webRef = useRef<any>(null);
  const [pendingLocation, setPendingLocation] = useState<MapLocation | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  const initLat = initialLocation?.lat ?? 15.3694;
  const initLng = initialLocation?.lng ?? 44.1910;
  const zoom    = initialLocation ? 15 : 12;

  const mapHtml = buildMapHtml(initLat, initLng, zoom);

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "location") {
        setPendingLocation({
          lat: data.lat,
          lng: data.lng,
          displayName: data.displayName,
          shortAddress: data.shortAddress,
          city: data.city,
          governorate: data.governorate,
          district: data.district,
          road: data.road,
        });
      }
    } catch {}
  }, []);

  const handleMyLocation = async () => {
    try {
      setLocLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const msg = JSON.stringify({
        type: "setView",
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        zoom: 16,
      });
      webRef.current?.injectJavaScript(`handleMsg({ data: '${msg.replace(/'/g, "\\'")}' }); true;`);
    } catch {
    } finally {
      setLocLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!pendingLocation) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onConfirm(pendingLocation);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 60 : insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity
            style={styles.myLocBtn}
            onPress={handleMyLocation}
            disabled={locLoading}
          >
            {locLoading ? (
              <ActivityIndicator size="small" color={colors.light.gold} />
            ) : (
              <Feather name="navigation" size={18} color={colors.light.gold} />
            )}
          </TouchableOpacity>
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          {!mapReady && (
            <View style={styles.mapLoading}>
              <ActivityIndicator size="large" color={colors.light.navy} />
              <Text style={styles.mapLoadingText}>جارٍ تحميل الخريطة...</Text>
            </View>
          )}
          <WebView
            ref={webRef}
            source={{ html: mapHtml }}
            style={[styles.webview, !mapReady && { opacity: 0 }]}
            onLoad={() => setMapReady(true)}
            onMessage={handleMessage}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState={false}
            allowsInlineMediaPlayback
            mixedContentMode="always"
            originWhitelist={["*"]}
          />
        </View>

        {/* Selected location card */}
        <View style={[styles.bottomCard, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          {pendingLocation ? (
            <View style={styles.locationInfo}>
              <View style={styles.locationIcon}>
                <Feather name="map-pin" size={20} color={colors.light.gold} />
              </View>
              <View style={styles.locationText}>
                <Text style={styles.locationShort} numberOfLines={2}>
                  {pendingLocation.shortAddress}
                </Text>
                <View style={styles.locationMeta}>
                  {pendingLocation.governorate ? (
                    <Text style={styles.locationMetaItem}>📍 {pendingLocation.governorate}</Text>
                  ) : null}
                  <Text style={styles.locationMetaItem}>
                    {pendingLocation.lat.toFixed(4)}°N, {pendingLocation.lng.toFixed(4)}°E
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.noLocation}>
              <Feather name="crosshair" size={16} color={colors.light.mutedForeground} />
              <Text style={styles.noLocationText}>حرّك الخريطة لاختيار الموقع</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.confirmBtn, !pendingLocation && styles.confirmBtnDisabled]}
            onPress={handleConfirm}
            disabled={!pendingLocation}
            activeOpacity={0.85}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.confirmBtnText}>تأكيد الموقع</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.light.background },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    backgroundColor: colors.light.background,
    zIndex: 10,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontFamily: "Cairo_700Bold",
    fontSize: 17,
    color: colors.light.foreground,
    textAlign: "center",
  },
  myLocBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  mapContainer: { flex: 1, position: "relative" },
  mapLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center", justifyContent: "center",
    backgroundColor: colors.light.muted, gap: 12, zIndex: 5,
  },
  mapLoadingText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
  },
  webview: { flex: 1 },
  bottomCard: {
    backgroundColor: colors.light.background,
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  locationInfo: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: colors.light.muted,
    borderRadius: 14,
    padding: 12,
  },
  locationIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.light.gold,
    flexShrink: 0,
  },
  locationText: { flex: 1, gap: 4 },
  locationShort: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.foreground,
    textAlign: "right",
    lineHeight: 22,
  },
  locationMeta: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  locationMetaItem: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
  },
  noLocation: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.light.muted,
    borderRadius: 14,
    padding: 14,
  },
  noLocationText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    color: colors.light.mutedForeground,
  },
  confirmBtn: {
    backgroundColor: "#10B981",
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmBtnDisabled: { opacity: 0.45 },
  confirmBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
});
