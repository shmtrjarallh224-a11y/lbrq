import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "@/constants/colors";
import { ChatMessage, useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

export default function ChatScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const insets = useSafeAreaInsets();
  const { currentUser, shipments, chatMessages, sendMessage } = useApp();

  const flatRef = useRef<FlatList>(null);
  const [text, setText] = useState("");

  const shipment = shipments.find((s) => s.id === orderId);
  const messages = chatMessages[orderId!] ?? [];
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const otherName =
    currentUser?.type === "driver"
      ? shipment
        ? `العميل • ${shipment.from}`
        : "العميل"
      : shipment?.driverName ?? "الوكيل";

  useEffect(() => {
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: false }), 100);
  }, [messages.length]);

  const handleSend = () => {
    if (!text.trim() || !currentUser) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage({
      orderId: orderId!,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderType: (currentUser.type === "driver" ? "driver" : "customer") as "customer" | "driver",
      text: text.trim(),
    });
    setText("");
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handlePickImage = async () => {
    if (!currentUser) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      sendMessage({
        orderId: orderId!,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderType: (currentUser.type === "driver" ? "driver" : "customer") as "customer" | "driver",
        imageUri: result.assets[0].uri,
      });
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 200);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isMine = item.senderId === currentUser?.id;

    return (
      <View
        style={[
          styles.msgRow,
          isMine ? styles.msgRowMine : styles.msgRowOther,
        ]}
      >
        {!isMine && (
          <View style={styles.msgAvatar}>
            <Text style={styles.msgAvatarText}>{item.senderName.charAt(0)}</Text>
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleOther,
          ]}
        >
          {item.imageUri ? (
            <Image
              source={{ uri: item.imageUri }}
              style={styles.chatImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={[styles.msgText, isMine ? styles.msgTextMine : {}]}>
              {item.text}
            </Text>
          )}
          <Text
            style={[
              styles.msgTime,
              isMine ? styles.msgTimeMine : {},
            ]}
          >
            {new Date(item.timestamp).toLocaleTimeString("ar-YE", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <View style={[styles.container, { paddingTop: topPadding }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.light.foreground} />
          </TouchableOpacity>
          <View style={styles.headerMid}>
            <Text style={styles.headerName}>{otherName}</Text>
            {shipment && (
              <Text style={styles.headerSub}>
                {shipment.trackingCode} • {shipment.from} → {shipment.to}
              </Text>
            )}
          </View>
          <View style={styles.onlineDot} />
        </View>

        {/* Messages */}
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={[
            styles.messageList,
            { paddingBottom: 16 },
          ]}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatRef.current?.scrollToEnd({ animated: false })
          }
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Feather name="message-circle" size={44} color={colors.light.border} />
              <Text style={styles.emptyChatTitle}>ابدأ المحادثة</Text>
              <Text style={styles.emptyChatSub}>
                يمكنك إرسال رسائل نصية أو صور لتقدير السعر
              </Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            {
              paddingBottom:
                Platform.OS === "web" ? 24 : insets.bottom + 12,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handlePickImage}
            activeOpacity={0.7}
          >
            <Feather name="image" size={20} color={colors.light.navy} />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            placeholder="اكتب رسالتك..."
            value={text}
            onChangeText={setText}
            multiline
            textAlign="right"
            placeholderTextColor={colors.light.mutedForeground}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />

          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim()}
            activeOpacity={0.8}
          >
            <Feather name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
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
    backgroundColor: colors.light.card,
    gap: 12,
  },
  headerMid: { flex: 1, gap: 2 },
  headerName: {
    fontFamily: "Cairo_700Bold",
    fontSize: 16,
    color: colors.light.foreground,
    textAlign: "right",
  },
  headerSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 12,
    color: colors.light.mutedForeground,
    textAlign: "right",
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.light.success,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexGrow: 1,
    gap: 12,
  },
  msgRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 6,
  },
  msgRowMine: { justifyContent: "flex-start" },
  msgRowOther: { justifyContent: "flex-end" },
  msgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  msgAvatarText: {
    fontFamily: "Cairo_700Bold",
    fontSize: 14,
    color: colors.light.navy,
  },
  bubble: {
    maxWidth: "78%",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  bubbleMine: {
    backgroundColor: colors.light.navy,
    borderBottomLeftRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.light.card,
    borderWidth: 1,
    borderColor: colors.light.border,
    borderBottomRightRadius: 4,
  },
  msgText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
    textAlign: "right",
    lineHeight: 22,
  },
  msgTextMine: { color: "#fff" },
  msgTime: {
    fontFamily: "Cairo_400Regular",
    fontSize: 11,
    color: colors.light.mutedForeground,
    textAlign: "left",
  },
  msgTimeMine: { color: "rgba(255,255,255,0.6)" },
  chatImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
  },
  inputBar: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
    backgroundColor: colors.light.card,
    gap: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.light.goldLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.light.gold,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.light.background,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.light.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    color: colors.light.foreground,
    maxHeight: 110,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { opacity: 0.4 },
  emptyChat: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
    paddingHorizontal: 30,
  },
  emptyChatTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 18,
    color: colors.light.foreground,
    textAlign: "center",
  },
  emptyChatSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    color: colors.light.mutedForeground,
    textAlign: "center",
    lineHeight: 22,
  },
});
