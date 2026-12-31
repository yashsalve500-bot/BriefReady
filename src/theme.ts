const key = "briefready-theme";

export function readDarkTheme() {
  try {
    return localStorage.getItem(key) === "dark";
  } catch {
    return false;
  }
}

export function rememberTheme(dark: boolean) {
  try {
    localStorage.setItem(key, dark ? "dark" : "light");
  } catch {
    // Keep the in-memory selection when the browser blocks storage.
  }
}
