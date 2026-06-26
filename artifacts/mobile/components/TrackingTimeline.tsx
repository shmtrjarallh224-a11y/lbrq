import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { TimelineEvent } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import colors from "@/constants/colors";

interface TrackingTimelineProps {
  events: TimelineEvent[];
}

export function TrackingTimeline({ events }: TrackingTimelineProps) {
  return (
    <View style={styles.container}>
      {events.map((event, idx) => {
        const isLast = idx === events.length - 1;
        return (
          <View key={idx} style={styles.row}>
            <View style={styles.leftCol}>
              <View
                style={[
                  styles.dot,
                  event.completed && styles.dotCompleted,
                  event.current && styles.dotCurrent,
                  !event.completed && !event.current && styles.dotPending,
                ]}
              >
                {event.completed ? (
                  <Feather name="check" size={10} color="#fff" />
                ) : event.current ? (
                  <View style={styles.innerDot} />
                ) : null}
              </View>
              {!isLast && (
                <View
                  style={[
                    styles.line,
                    event.completed ? styles.lineCompleted : styles.linePending,
                  ]}
                />
              )}
            </View>
            <View style={[styles.content, isLast && { paddingBottom: 0 }]}>
              <Text
                style={[
                  styles.label,
                  !event.completed && !event.current && styles.labelPending,
                  event.current && styles.labelCurrent,
                ]}
              >
                {event.label}
              </Text>
              {event.time ? (
                <Text style={styles.time}>{event.time}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
  },
  leftCol: {
    alignItems: "center",
    width: 24,
    marginLeft: 12,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  dotCompleted: {
    backgroundColor: colors.light.success,
  },
  dotCurrent: {
    backgroundColor: colors.light.gold,
    shadowColor: colors.light.gold,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  dotPending: {
    backgroundColor: colors.light.muted,
    borderWidth: 2,
    borderColor: colors.light.border,
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: colors.light.success,
  },
  linePending: {
    backgroundColor: colors.light.border,
  },
  content: {
    flex: 1,
    paddingBottom: 20,
  },
  label: {
    fontSize: 15,
    fontFamily: "Cairo_600SemiBold",
    color: colors.light.foreground,
    textAlign: "right",
  },
  labelCurrent: {
    color: colors.light.gold,
  },
  labelPending: {
    color: colors.light.mutedForeground,
    fontFamily: "Cairo_400Regular",
  },
  time: {
    fontSize: 12,
    fontFamily: "Cairo_400Regular",
    color: colors.light.mutedForeground,
    textAlign: "right",
    marginTop: 2,
  },
});
