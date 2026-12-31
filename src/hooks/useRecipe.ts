import { useLocalSearchParams } from "expo-router";
import { useBook } from "@/store";
export function useRecipe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return useBook((s) => s.recipes.find((r) => r.id === id));
}
