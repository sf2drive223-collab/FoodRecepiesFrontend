import React from "react";
import {
  Pressable,
  ScrollView,
  Text,
  View,
  TextInput,
  TextInputProps,
  ViewStyle,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  ChevronLeft,
  ChefHat,
  Leaf,
  LucideIcon,
  Search,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "@/constants/theme";
type Kids = { children: React.ReactNode };
export function T({
  children,
  size = 15,
  bold = false,
  title = false,
  color,
  center = false,
  lines,
}: Kids & {
  size?: number;
  bold?: boolean;
  title?: boolean;
  color?: string;
  center?: boolean;
  lines?: number;
}) {
  const c = useTheme();
  return (
    <Text
      numberOfLines={lines}
      style={{
        color: color || c.ink,
        fontFamily: title ? "Georgia" : undefined,
        fontSize: size,
        fontWeight: title || bold ? "700" : "400",
        lineHeight: Math.round(size * 1.32),
        textAlign: center ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}
export function Row({ children, wrap = false }: Kids & { wrap?: boolean }) {
  return (
    <View
      className="flex-row items-center gap-2"
      style={{ flexWrap: wrap ? "wrap" : "nowrap" }}
    >
      {children}
    </View>
  );
}
export function Tap({
  children,
  on,
  style,
  label,
  disabled,
}: Kids & {
  on: () => void;
  style?: ViewStyle;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        on();
      }}
      style={({ pressed }) => [
        style,
        { opacity: disabled ? 0.4 : pressed ? 0.72 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Icon({
  icon: I,
  on,
  label,
  active = false,
}: {
  icon: LucideIcon;
  on: () => void;
  label: string;
  active?: boolean;
}) {
  const c = useTheme();
  return (
    <Tap
      label={label}
      on={on}
      style={{ backgroundColor: c.paper, borderRadius: 24, padding: 10 }}
    >
      <I
        size={21}
        color={active ? "#D85848" : c.green}
        fill={active ? "#D85848" : "transparent"}
      />
    </Tap>
  );
}
export function Button({
  text,
  on,
  soft,
  gold,
  disabled,
}: {
  text: string;
  on: () => void;
  soft?: boolean;
  gold?: boolean;
  disabled?: boolean;
}) {
  const c = useTheme();
  return (
    <Tap
      disabled={disabled}
      on={on}
      style={{
        padding: 15,
        borderRadius: 18,
        backgroundColor: gold ? "#F3BC56" : soft ? c.sage : "#234D38",
      }}
    >
      <T
        center
        bold
        size={16}
        color={gold ? "#193825" : soft ? c.green : "white"}
      >
        {text}
      </T>
    </Tap>
  );
}
export function Logo({ size = 36, color }: { size?: number; color?: string }) {
  const c = useTheme();
  return (
    <View>
      <ChefHat size={size} color={color || c.green} strokeWidth={1.7} />
      <Leaf
        size={size * 0.45}
        fill="#E9A05B"
        color="#E9A05B"
        style={{ position: "absolute", right: -3, top: 0 }}
      />
    </View>
  );
}
export function Panel({ children }: Kids) {
  const c = useTheme();
  return (
    <View
      className="rounded-3xl p-4 gap-3"
      style={{ backgroundColor: c.paper }}
    >
      {children}
    </View>
  );
}
export function Header({
  name,
  children,
  back = true,
}: {
  name: string;
  back?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Row>
      {back && (
        <Icon
          icon={ChevronLeft}
          label="Back"
          on={() =>
            router.canGoBack() ? router.back() : router.replace("/home")
          }
        />
      )}
      <View className="flex-1">
        <T title size={24}>
          {name}
        </T>
      </View>
      {children}
    </Row>
  );
}
export function Page({
  children,
  footer,
}: Kids & { footer?: React.ReactNode }) {
  const c = useTheme();
  return (
    <SafeAreaView
      edges={footer ? ["top", "bottom"] : ["top"]}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 18, paddingBottom: 42 }}
        >
          <Animated.View
            entering={FadeInDown.duration(280)}
            style={{ gap: 18 }}
          >
            {children}
          </Animated.View>
        </ScrollView>
        {footer && <View className="px-5 py-2">{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Field({
  label,
  ...props
}: TextInputProps & { label?: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: 5 }}>
      {label && (
        <T bold size={13}>
          {label}
        </T>
      )}
      <TextInput
        placeholderTextColor={c.muted}
        {...props}
        style={{
          backgroundColor: c.paper,
          color: c.ink,
          borderColor: c.line,
          borderWidth: 1,
          borderRadius: 15,
          padding: 13,
          fontSize: 16,
          minHeight: props.multiline ? 86 : 46,
          textAlignVertical: "top",
        }}
      />
    </View>
  );
}
export function SearchBox({
  value,
  on,
}: {
  value: string;
  on: (v: string) => void;
}) {
  const c = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.paper,
        borderRadius: 18,
        paddingHorizontal: 13,
      }}
    >
      <Row>
        <Search color={c.muted} size={19} />
        <TextInput
          style={{ flex: 1, height: 50, color: c.ink, fontSize: 15 }}
          placeholderTextColor={c.muted}
          value={value}
          clearButtonMode="while-editing"
          placeholder="Search recipes, ingredients..."
          onChangeText={on}
        />
      </Row>
    </View>
  );
}
export function Chips({
  options,
  value,
  on,
  label,
}: {
  options: readonly string[];
  value: string;
  on: (x: string) => void;
  label?: string;
}) {
  const c = useTheme();
  return (
    <View style={{ gap: 7 }}>
      {label && (
        <T size={13} bold>
          {label}
        </T>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 7 }}
      >
        {options.map((x) => (
          <Tap
            key={x}
            on={() => on(x)}
            style={{
              paddingHorizontal: 15,
              paddingVertical: 10,
              borderRadius: 30,
              backgroundColor: x === value ? "#234D38" : c.sage,
            }}
          >
            <T bold size={13} color={x === value ? "white" : c.green}>
              {x}
            </T>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}
