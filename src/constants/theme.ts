import { useColorScheme } from "react-native";
import { useBook } from "@/store";
export function useTheme() {
  const a = useBook((s) => s.prefs.appearance),
    mode = useColorScheme();
  const dark = a === "Dark" || (a === "System" && mode === "dark");
  return dark
    ? {
        dark,
        bg: "#101C16",
        ink: "#F7F4EB",
        paper: "#1C3026",
        green: "#ACDCAD",
        sage: "#304D3B",
        muted: "#B5C7BB",
        line: "#395044",
      }
    : {
        dark,
        bg: "#F7F4EB",
        ink: "#1C211D",
        paper: "#FFFDF8",
        green: "#234D38",
        sage: "#DCE7D5",
        muted: "#58675D",
        line: "#E6E4D9",
      };
}
