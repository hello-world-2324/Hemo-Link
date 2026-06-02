const KEY = "hemolink_token";

/** Per-tab session so different accounts can be open in separate browser tabs. */
export function getStoredToken() {
  let token = sessionStorage.getItem(KEY);
  if (!token) {
    token = localStorage.getItem(KEY);
    if (token) {
      sessionStorage.setItem(KEY, token);
      localStorage.removeItem(KEY);
    }
  }
  return token || "";
}

export function setStoredToken(token) {
  sessionStorage.setItem(KEY, token);
  localStorage.removeItem(KEY);
}

export function clearStoredToken() {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}
