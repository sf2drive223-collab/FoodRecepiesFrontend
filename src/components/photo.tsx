import { Image, Alert } from "react-native";
import { launchImageLibraryAsync } from "expo-image-picker";
import { copyAsync, documentDirectory } from "expo-file-system/legacy";
import { randomUUID } from "expo-crypto";
import { Button } from "./ui";
import { picture } from "@/constants/photos";
export function Photo({
  value,
  on,
  label,
}: {
  value: string;
  on: (s: string) => void;
  label: string;
}) {
  async function pick() {
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        allowsEditing: true,
      });
      if (result.canceled) return;
      const uri = result.assets[0].uri,
        name =
          randomUUID() +
          "." +
          (uri
            .split(".")
            .pop()
            ?.match(/^(png|jpg|jpeg|heic|webp)$/i)?.[0] || "jpg");
      await copyAsync({ from: uri, to: documentDirectory + name });
      on(name);
    } catch (e) {
      Alert.alert("Could not add photo", String(e));
    }
  }
  return (
    <>
      {!!value && (
        <Image
          source={picture(value, "Breakfast")}
          style={{ width: "100%", height: 180, borderRadius: 22 }}
        />
      )}
      <Button soft text={label} on={pick} />
      {!!value && <Button soft text="Remove photo" on={() => on("")} />}
    </>
  );
}
