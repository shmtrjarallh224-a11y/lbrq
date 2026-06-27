/**
 * MapPickerModal.web.tsx — نسخة الويب (بدون WebView)
 * تُختار تلقائياً بواسطة Expo عند التشغيل على منصة web
 */

import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useRef, useState } from "react";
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

// ─── HTML الخريطة الكاملة ─────────────────────────────────────────────────────
const buildMapHtml = (lat: number, lng: number, zoom: number) => `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html,body { height:100%; background:#e8eaed; font-family:Arial,sans-serif; }
    #map { height:100%; width:100%; }

    /* ── مؤشر الوسط ── */
    #crosshair {
      position:fixed; top:50%; left:50%;
      transform:translate(-50%,-72%);
      z-index:1000; pointer-events:none;
      transition:transform .15s ease;
    }
    #crosshair.lifted { transform:translate(-50%,-82%); }

    /* ── شريط البحث ── */
    #search-wrap {
      position:fixed; top:10px; right:10px; left:10px; z-index:1001;
    }
    #search-box {
      display:flex; align-items:center; gap:8px;
      background:#fff; border-radius:12px;
      box-shadow:0 2px 12px rgba(0,0,0,.18);
      padding:10px 14px;
    }
    #search-input {
      flex:1; border:none; outline:none;
      font-size:15px; direction:rtl; text-align:right;
      background:transparent; color:#1A2744; font-family:Arial,sans-serif;
    }
    #search-input::placeholder { color:#aaa; }
    #search-btn { background:none; border:none; cursor:pointer; font-size:18px; padding:2px 4px; color:#666; }
    #search-results {
      background:#fff; border-radius:10px; margin-top:6px;
      box-shadow:0 2px 14px rgba(0,0,0,.14);
      display:none; overflow:hidden; max-height:200px; overflow-y:auto;
    }
    .sr-item {
      padding:12px 14px; border-bottom:1px solid #f0f0f0;
      font-size:13px; direction:rtl; cursor:pointer; color:#222; line-height:1.5;
    }
    .sr-item:hover { background:#f8f9fc; }
    .sr-item:last-child { border-bottom:none; }

    /* ── بار العنوان السفلي ── */
    #addr-bar {
      position:fixed; bottom:0; left:0; right:0; z-index:1000;
      background:#fff; border-top:1px solid #eee;
      padding:12px 16px 14px;
      font-size:13px; color:#444; text-align:right; direction:rtl; line-height:1.6;
    }
    #addr-bar .addr-main { font-weight:bold; color:#1A2744; font-size:15px; }
    #addr-bar .addr-sub  { color:#888; font-size:12px; margin-top:3px; }

    /* ── زر موقعي الحالي ── */
    #loc-btn {
      position:fixed; bottom:86px; left:12px; z-index:1001;
      width:46px; height:46px; border-radius:23px;
      background:#1A2744;
      display:flex; align-items:center; justify-content:center;
      cursor:pointer;
      box-shadow:0 3px 12px rgba(0,0,0,.35);
      border:none; font-size:20px;
      transition:background .15s;
    }
    #loc-btn:hover { background:#0f1a30; }
    #loc-btn:active { transform:scale(.94); }

    /* ── بيل التحميل ── */
    #loading-pill {
      position:fixed; top:70px; left:50%; transform:translateX(-50%);
      z-index:1002; background:rgba(26,39,68,.85); color:#fff;
      padding:6px 16px; border-radius:20px; font-size:12px;
      display:none; white-space:nowrap;
    }

    /* ── رسالة الإذن ── */
    #perm-msg {
      position:fixed; bottom:100px; left:50%; transform:translateX(-50%);
      z-index:1003; background:#B91C1C; color:#fff;
      padding:8px 20px; border-radius:12px; font-size:13px;
      display:none; white-space:nowrap; text-align:center;
    }

    .leaflet-control-zoom { margin:10px !important; }
    .leaflet-control-attribution { display:none !important; }
  </style>
</head>
<body>
  <div id="map"></div>

  <div id="crosshair">
    <svg width="44" height="56" viewBox="0 0 44 56">
      <defs>
        <filter id="sh">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,.25)"/>
        </filter>
      </defs>
      <ellipse cx="22" cy="52" rx="7" ry="3.5" fill="rgba(0,0,0,.18)"/>
      <path d="M22,2 C13,2 6,9 6,18 C6,30 22,50 22,50 C22,50 38,30 38,18 C38,9 31,2 22,2 Z"
            fill="#1A2744" filter="url(#sh)"/>
      <circle cx="22" cy="18" r="8" fill="#E8A020"/>
      <circle cx="22" cy="18" r="4" fill="#fff"/>
    </svg>
  </div>

  <div id="search-wrap">
    <div id="search-box">
      <span style="color:#999;font-size:18px;flex-shrink:0">🔍</span>
      <input id="search-input" type="text" placeholder="ابحث: صنعاء، شارع الزبيري، عدن..."/>
      <button id="search-btn" onclick="clearSearch()">✕</button>
    </div>
    <div id="search-results"></div>
  </div>

  <button id="loc-btn" onclick="getUserLocation()" title="موقعي الحالي">📍</button>

  <div id="loading-pill">جارٍ تحديد العنوان...</div>
  <div id="perm-msg">يرجى السماح بالوصول إلى الموقع</div>

  <div id="addr-bar">
    <div class="addr-main" id="addr-main-text">جارٍ تحديد موقعك...</div>
    <div class="addr-sub"  id="addr-coords">${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E</div>
  </div>

  <script>
    var DEFAULT = { lat:${lat}, lng:${lng} };
    var map, revTimer, curLat, curLng, curData;

    /* ── إرسال رسالة للنافذة الأم ── */
    function postToRN(data) {
      try { window.parent.postMessage(JSON.stringify(data), '*'); } catch(e){}
    }

    /* ── تهيئة الخريطة ── */
    function initMap() {
      map = L.map('map', {
        center: [DEFAULT.lat, DEFAULT.lng],
        zoom: ${zoom},
        zoomControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'topright' }).addTo(map);

      curLat = DEFAULT.lat; curLng = DEFAULT.lng;
      var crosshair  = document.getElementById('crosshair');
      var addrMain   = document.getElementById('addr-main-text');
      var addrCoords = document.getElementById('addr-coords');
      var loading    = document.getElementById('loading-pill');

      map.on('movestart', function() { crosshair.classList.add('lifted'); });
      map.on('moveend', function() {
        crosshair.classList.remove('lifted');
        var c = map.getCenter();
        curLat = c.lat; curLng = c.lng;
        addrCoords.textContent = c.lat.toFixed(5)+'°N, '+c.lng.toFixed(5)+'°E';
        clearTimeout(revTimer);
        loading.style.display = 'block';
        loading.textContent = 'جارٍ تحديد العنوان...';
        revTimer = setTimeout(function() { reverseGeocode(curLat, curLng); }, 800);
      });

      postToRN({ type:'ready' });

      /* ── طلب الموقع تلقائياً عند الفتح ── */
      if (navigator.geolocation) {
        loading.style.display = 'block';
        loading.textContent = 'جارٍ تحديد موقعك...';
        navigator.geolocation.getCurrentPosition(
          function(pos) {
            loading.style.display = 'none';
            map.setView([pos.coords.latitude, pos.coords.longitude], 15, { animate:false });
            reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          },
          function() {
            loading.style.display = 'none';
            reverseGeocode(DEFAULT.lat, DEFAULT.lng);
          },
          { enableHighAccuracy:true, timeout:8000 }
        );
      } else {
        setTimeout(function() { reverseGeocode(DEFAULT.lat, DEFAULT.lng); }, 400);
      }
    }

    /* ── زر موقعي الحالي ── */
    function getUserLocation() {
      if (!navigator.geolocation) {
        showPermMsg('المتصفح لا يدعم الموقع الجغرافي');
        return;
      }
      var loading = document.getElementById('loading-pill');
      loading.style.display = 'block';
      loading.textContent = 'جارٍ تحديد موقعك...';
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          loading.style.display = 'none';
          map.setView([pos.coords.latitude, pos.coords.longitude], 16, { animate:true });
        },
        function(err) {
          loading.style.display = 'none';
          if (err.code === err.PERMISSION_DENIED) {
            showPermMsg('يرجى السماح بالوصول إلى الموقع');
          }
        },
        { enableHighAccuracy:true, timeout:10000 }
      );
    }

    function showPermMsg(msg) {
      var el = document.getElementById('perm-msg');
      el.textContent = msg;
      el.style.display = 'block';
      setTimeout(function() { el.style.display='none'; }, 3000);
    }

    /* ── عكس الجيوكود (إحداثيات ← عنوان) ── */
    function reverseGeocode(lat, lng) {
      var loading  = document.getElementById('loading-pill');
      var addrMain = document.getElementById('addr-main-text');
      var addrCoords = document.getElementById('addr-coords');
      addrCoords.textContent = lat.toFixed(5)+'°N, '+lng.toFixed(5)+'°E';

      fetch('https://nominatim.openstreetmap.org/reverse?lat='+lat+'&lon='+lng+'&format=json&accept-language=ar', {
        headers:{ 'User-Agent':'AlBarqApp/1.0' }
      })
      .then(function(r){ return r.json(); })
      .then(function(d){
        loading.style.display = 'none';
        var a = d.address || {};
        var city  = a.city || a.town || a.village || a.county || '';
        var gov   = a.state || '';
        var dist  = a.suburb || a.neighbourhood || a.quarter || '';
        var road  = a.road || a.pedestrian || a.path || '';
        var short = [road, dist, city].filter(Boolean).join('، ')
                  || (d.display_name ? d.display_name.split(',').slice(0,3).join('،') : '');

        addrMain.textContent = short || (lat.toFixed(4)+'°N, '+lng.toFixed(4)+'°E');

        curData = {
          type:'location', lat:lat, lng:lng,
          displayName: d.display_name || '',
          shortAddress: short || (lat.toFixed(4)+'°N, '+lng.toFixed(4)+'°E'),
          city:city, governorate:gov, district:dist, road:road,
        };
        postToRN(curData);
      })
      .catch(function(){
        loading.style.display = 'none';
        var short = lat.toFixed(4)+'°N, '+lng.toFixed(4)+'°E';
        addrMain.textContent = short;
        curData = { type:'location', lat:lat, lng:lng, displayName:short, shortAddress:short, city:'', governorate:'', district:'', road:'' };
        postToRN(curData);
      });
    }

    /* ── استقبال رسائل من الأب ── */
    function handleMsg(e) {
      try {
        var raw = e.data;
        var d = typeof raw==='string' ? JSON.parse(raw) : raw;
        if (d.type==='setView' && map) {
          map.setView([d.lat, d.lng], d.zoom||15, { animate:true });
        }
      } catch(err){}
    }
    window.addEventListener('message', handleMsg);

    /* ── البحث ── */
    var sTimer = null;
    function doSearch(q) {
      fetch('https://nominatim.openstreetmap.org/search?q='+encodeURIComponent(q+' اليمن')+'&format=json&limit=6&accept-language=ar')
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (!res.length) return;
        var sr = document.getElementById('search-results');
        sr.innerHTML = '';
        res.forEach(function(r){
          var d = document.createElement('div');
          d.className = 'sr-item';
          d.textContent = r.display_name.split(',').slice(0,3).join('،');
          d.onclick = function(){
            if (map) map.setView([parseFloat(r.lat), parseFloat(r.lon)], 15, { animate:true });
            sr.style.display = 'none';
            document.getElementById('search-input').value = '';
          };
          sr.appendChild(d);
        });
        sr.style.display = 'block';
      })
      .catch(function(){});
    }
    function clearSearch(){
      document.getElementById('search-input').value = '';
      document.getElementById('search-results').style.display = 'none';
    }

    document.addEventListener('DOMContentLoaded', function(){
      var inp = document.getElementById('search-input');
      var sr  = document.getElementById('search-results');
      if (inp) {
        inp.addEventListener('input', function(){
          clearTimeout(sTimer);
          var q = this.value.trim();
          if (q.length < 2) { sr.style.display='none'; return; }
          sTimer = setTimeout(function(){ doSearch(q); }, 600);
        });
      }
      document.addEventListener('click', function(e){
        if (!sr.contains(e.target) && e.target!==inp) sr.style.display='none';
      });
    });

    if (typeof L !== 'undefined') {
      initMap();
    } else {
      window.addEventListener('load', function(){
        if (typeof L !== 'undefined') initMap();
      });
    }
  <\/script>
</body>
</html>`;

// ─── Component ────────────────────────────────────────────────────────────────
export function MapPickerModal({
  visible,
  title,
  onClose,
  onConfirm,
  initialLocation,
}: MapPickerModalProps) {
  const insets = useSafeAreaInsets();

  const containerRef = useRef<View>(null);
  const iframeRef    = useRef<HTMLIFrameElement | null>(null);

  const [pendingLocation, setPendingLocation] = useState<MapLocation | null>(null);
  const [mapReady,   setMapReady]   = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const readyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initLat = initialLocation?.lat ?? 15.3694;
  const initLng = initialLocation?.lng ?? 44.1910;
  const zoom    = initialLocation ? 15 : 12;

  // ── دورة حياة الخريطة ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!visible) {
      if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
      setMapReady(false);
      setPendingLocation(null);
      iframeRef.current = null;
      return;
    }

    setMapReady(false);
    setPendingLocation(null);

    // Fallback بعد 8 ثواني
    readyTimerRef.current = setTimeout(() => setMapReady(true), 8000);

    const onMsg = (event: MessageEvent) => {
      try {
        const data = typeof event.data === "string"
          ? JSON.parse(event.data) : event.data;
        if (data.type === "ready") {
          if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
          setMapReady(true);
        }
        if (data.type === "location") {
          setPendingLocation({
            lat: data.lat, lng: data.lng,
            displayName: data.displayName ?? "",
            shortAddress: data.shortAddress ?? "",
            city: data.city ?? "",
            governorate: data.governorate ?? "",
            district: data.district ?? "",
            road: data.road ?? "",
          });
        }
      } catch {}
    };
    window.addEventListener("message", onMsg);

    // حقن الـ iframe بعد إطار واحد لضمان أن الـ ref جاهز
    const t = setTimeout(() => {
      const node = containerRef.current as unknown as HTMLElement | null;
      if (!node) return;
      // إزالة قديم
      const old = node.querySelector("iframe");
      if (old) node.removeChild(old);

      const html   = buildMapHtml(initLat, initLng, zoom);
      const iframe = document.createElement("iframe");
      // لا sandbox — لإتاحة الـ fetch لـ Leaflet و Nominatim
      iframe.setAttribute("srcdoc", html);
      iframe.style.cssText = "width:100%;height:100%;border:none;display:block;";
      node.appendChild(iframe);
      iframeRef.current = iframe;
    }, 60);

    return () => {
      clearTimeout(t);
      if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
      window.removeEventListener("message", onMsg);
    };
  }, [visible, initLat, initLng, zoom]);

  // ── موقعي الحالي (من الزر الخارجي بالهيدر) ───────────────────────────────
  const handleMyLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocLoading(false);
        const msg = JSON.stringify({ type: "setView", lat: pos.coords.latitude, lng: pos.coords.longitude, zoom: 16 });
        iframeRef.current?.contentWindow?.postMessage(msg, "*");
      },
      () => setLocLoading(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleConfirm = useCallback(() => {
    if (!pendingLocation) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onConfirm(pendingLocation);
  }, [pendingLocation, onConfirm]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 60 : insets.top }]}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity style={styles.myLocBtn} onPress={handleMyLocation} disabled={locLoading}>
            {locLoading
              ? <ActivityIndicator size="small" color={colors.light.gold} />
              : <Feather name="navigation" size={18} color={colors.light.gold} />
            }
          </TouchableOpacity>
        </View>

        {/* حاوية الخريطة — الـ iframe يُحقن هنا */}
        <View ref={containerRef} style={styles.mapContainer}>
          {!mapReady && (
            <View style={styles.mapLoading}>
              <ActivityIndicator size="large" color={colors.light.navy} />
              <Text style={styles.mapLoadingText}>جارٍ تحميل الخريطة...</Text>
              <Text style={styles.mapLoadingHint}>
                تحقق من اتصال الإنترنت وأذونات الموقع
              </Text>
            </View>
          )}
        </View>

        {/* البطاقة السفلية */}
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
              <Text style={styles.noLocationText}>حرّك الخريطة لاختيار الموقع الدقيق</Text>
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
    flexDirection: "row-reverse", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.light.border,
    backgroundColor: colors.light.background, zIndex: 10,
  },
  closeBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.light.muted,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: {
    flex: 1, fontFamily: "Cairo_700Bold", fontSize: 17,
    color: colors.light.foreground, textAlign: "center",
  },
  myLocBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.light.gold,
  },
  mapContainer: { flex: 1, position: "relative", overflow: "hidden" },
  mapLoading: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "#e8eaed", gap: 12, zIndex: 5,
  },
  mapLoadingText: {
    fontFamily: "Cairo_600SemiBold", fontSize: 15, color: colors.light.foreground,
  },
  mapLoadingHint: {
    fontFamily: "Cairo_400Regular", fontSize: 12, color: colors.light.mutedForeground,
    textAlign: "center", paddingHorizontal: 24,
  },
  bottomCard: {
    backgroundColor: colors.light.background,
    paddingHorizontal: 16, paddingTop: 14, gap: 12,
    borderTopWidth: 1, borderTopColor: colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 10,
  },
  locationInfo: {
    flexDirection: "row-reverse", alignItems: "flex-start", gap: 12,
    backgroundColor: colors.light.muted, borderRadius: 14, padding: 13,
  },
  locationIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.light.goldLight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.light.gold, flexShrink: 0,
  },
  locationText: { flex: 1, gap: 4 },
  locationShort: {
    fontFamily: "Cairo_700Bold", fontSize: 14,
    color: colors.light.foreground, textAlign: "right", lineHeight: 22,
  },
  locationMeta: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  locationMetaItem: {
    fontFamily: "Cairo_400Regular", fontSize: 11, color: colors.light.mutedForeground,
  },
  noLocation: {
    flexDirection: "row-reverse", alignItems: "center", gap: 8,
    backgroundColor: colors.light.muted, borderRadius: 14, padding: 14,
  },
  noLocationText: {
    fontFamily: "Cairo_400Regular", fontSize: 13, color: colors.light.mutedForeground,
  },
  confirmBtn: {
    backgroundColor: "#10B981", borderRadius: 14, paddingVertical: 15,
    flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8,
  },
  confirmBtnDisabled: { opacity: 0.45 },
  confirmBtnText: { fontFamily: "Cairo_700Bold", fontSize: 16, color: "#fff" },
});
