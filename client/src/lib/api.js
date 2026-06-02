import axios from "axios";
import { getStoredToken } from "./authStorage.js";

const api = axios.create({
  baseURL: "/api",
});

const publicAuthPaths = ["/auth/login", "/auth/register"];

api.interceptors.request.use((config) => {
  const path = config.url || "";
  const isPublicAuth = publicAuthPaths.some((p) => path.includes(p));
  if (!isPublicAuth) {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;
