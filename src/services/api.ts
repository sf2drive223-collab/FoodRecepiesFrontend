import Constants from "expo-constants";

export function backendUrl() {
  const configured =
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
    process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (__DEV__) {
    const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
    return "http://" + host + ":8002";
  }
  throw Error("Set EXPO_PUBLIC_API_BASE_URL before building the app.");
}

export async function request(path: string, options?: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(backendUrl() + path, {
      ...options,
      signal: controller.signal,
    });
    if (!response.ok)
      throw Error(
        "Recipe API returned " +
          response.status +
          ". Check the backend and MongoDB.",
      );
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
