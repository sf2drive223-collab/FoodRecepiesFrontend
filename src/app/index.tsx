import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChefHat, ChevronDown, ChevronUp } from "lucide-react-native";

const options = [
  "Airfryer",
  "Soups",
  "Breakfast Receipes",
  "Lunch Receipes",
  "Dinner Receipes",
  "Sanacks and salads",
];

export default function App() {
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const dark = useColorScheme() === "dark";
  const background = dark ? "#101C16" : "#F7F4EB";
  const paper = dark ? "#1C3026" : "#FFFFFF";
  const green = dark ? "#ACDCAD" : "#234D38";
  const ink = dark ? "#F7F4EB" : "#1C211D";
  const line = dark ? "#40574B" : "#DBE1D8";
  const highlight = dark ? "#304D3B" : "#E7F0E3";
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {open && (
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />
        )}
        <View
          pointerEvents="box-none"
          style={styles.content}
          onAccessibilityEscape={() => setOpen(false)}
        >
          <View pointerEvents="none" style={styles.heading}>
            <ChefHat color={green} size={32} />
            <Text style={[styles.title, { color: green }]}>My Recipe Book</Text>
          </View>
          <Pressable
            accessibilityRole="combobox"
            accessibilityLabel="Select recepies"
            accessibilityValue={{ text: selected || "None" }}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen((value) => !value)}
            style={[
              styles.box,
              styles.row,
              { backgroundColor: paper, borderColor: open ? green : line },
            ]}
          >
            <Text style={[styles.text, { color: selected ? ink : green }]}>
              {selected || "Select recepies"}
            </Text>
            <Chevron size={21} color={green} />
          </Pressable>
          {open && (
            <View
              style={[
                styles.box,
                styles.menu,
                { backgroundColor: paper, borderColor: line },
              ]}
            >
              {options.map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityLabel={option}
                  accessibilityState={{ selected: selected === option }}
                  onPress={() => {
                    setSelected(option);
                    setOpen(false);
                  }}
                  style={[
                    styles.option,
                    selected === option && { backgroundColor: highlight },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      lineHeight: 22,
                      color: selected === option ? green : ink,
                      fontWeight: selected === option ? "600" : "400",
                    }}
                  >
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingVertical: 36,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },
  title: {
    fontFamily: "Georgia",
    fontSize: 28,
    fontWeight: "700",
    flexShrink: 1,
  },
  box: { borderWidth: 1, borderRadius: 15, overflow: "hidden" },
  menu: { marginTop: 8, padding: 6, gap: 2 },
  option: {
    minHeight: 48,
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 11,
    borderRadius: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    paddingVertical: 16,
    gap: 10,
  },
  text: { flex: 1, fontSize: 17, fontWeight: "500" },
});
