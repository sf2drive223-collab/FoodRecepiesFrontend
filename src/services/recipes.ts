import { Recipe } from "@/types";
import { request } from "./api";

export async function uploadRecipes(rows: Recipe[], fav: string[]) {
  for (const row of rows) {
    await request("/recipes/" + encodeURIComponent(row.id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...row, favourite: fav.includes(row.id) }),
    });
  }
}

export async function downloadRecipes() {
  const records: (Recipe & { favourite: boolean })[] =
    await request("/recipes");
  return {
    version: 1,
    rows: records.map(({ favourite, ...row }) => row),
    fav: records.filter((r) => r.favourite).map((r) => r.id),
  };
}
