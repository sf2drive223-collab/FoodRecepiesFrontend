import { uploadRecipes, downloadRecipes } from "./recipes";
import { getDocumentAsync } from "expo-document-picker";
import {
  cacheDirectory,
  documentDirectory,
  writeAsStringAsync,
  readAsStringAsync,
} from "expo-file-system/legacy";
import { shareAsync } from "expo-sharing";
import { randomUUID } from "expo-crypto";
import { Recipe } from "@/types";
import { valid } from "./book";
import { write, useBook } from "@/store";
import { Alert } from "react-native";
async function mapPhotos(r: Recipe, f: (s: string) => Promise<string>) {
  const photo = await f(r.photo);
  const steps = await Promise.all(
    r.steps.map(async (s) => ({ ...s, photo: await f(s.photo) })),
  );
  return { ...r, photo, steps };
}
const builtin = (s: string) => !s || /^sample:[0-9]$/.test(s);
export async function backup(server = false) {
  try {
    const { recipes, fav } = useBook.getState(),
      rows = [];
    for (const r of recipes)
      rows.push(
        await mapPhotos(r, async (s) =>
          builtin(s)
            ? s
            : "image:" +
              (await readAsStringAsync(documentDirectory + s, {
                encoding: "base64",
              })),
        ),
      );
    if (server) {
      await uploadRecipes(rows, fav);
      Alert.alert("Uploaded " + rows.length + " recipes");
      return;
    }
    const file = cacheDirectory + "My-Recipe-Book.json";
    await writeAsStringAsync(file, JSON.stringify({ version: 1, rows, fav }));
    await shareAsync(file, {
      mimeType: "application/json",
      UTI: "public.json",
    });
  } catch (e) {
    Alert.alert("Export failed", String(e));
  }
}
async function localFile() {
  const doc = await getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (doc.canceled) return;
  return JSON.parse(await readAsStringAsync(doc.assets[0].uri));
}
export async function restore(server = false) {
  try {
    const data = server ? await downloadRecipes() : await localFile();
    if (!data) return;
    const { version, rows, fav } = data;
    if (
      version !== 1 ||
      !Array.isArray(rows) ||
      !Array.isArray(fav) ||
      !rows.every(
        (r) =>
          valid(r) && typeof r.id === "string" && typeof r.sample === "boolean",
      )
    )
      throw Error("Select a My Recipe Book export.");
    const copies: Recipe[] = [];
    for (const row of rows) {
      const r = await mapPhotos(row, async (s) => {
        if (builtin(s)) return s;
        if (!/^image:[A-Za-z0-9+/]+=*$/.test(s)) throw Error("Invalid image");
        const name = randomUUID() + ".jpg";
        await writeAsStringAsync(documentDirectory + name, s.slice(6), {
          encoding: "base64",
        });
        return name;
      });
      copies.push({ ...r, id: randomUUID() });
    }
    if (
      write((db) =>
        copies.forEach((r, i) => {
          db.save(r);
          if (fav.includes(rows[i].id)) db.favorite(r.id, true);
        }),
      )
    )
      Alert.alert("Imported " + copies.length + " recipes");
  } catch (e) {
    Alert.alert("Import failed", String(e));
  }
}
