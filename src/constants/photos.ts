import { documentDirectory } from "expo-file-system/legacy";
import { categories, Category } from "@/types";
const photos = [
  require("../../assets/7.jpg"),
  require("../../assets/8.jpg"),
  require("../../assets/10.jpg"),
  require("../../assets/14.jpg"),
  require("../../assets/1.jpg"),
  require("../../assets/12.jpg"),
  require("../../assets/3.jpg"),
  require("../../assets/0.jpg"),
  require("../../assets/11.jpg"),
  require("../../assets/15.jpg"),
];
export function picture(photo: string, category: Category) {
  return photo.startsWith("sample:")
    ? photos[Number(photo.slice(7))]
    : photo
      ? { uri: documentDirectory + photo }
      : photos[categories.indexOf(category)];
}

