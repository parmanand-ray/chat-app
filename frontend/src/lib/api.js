import axios from "axios";
import { serverUrl } from "./config";

// Ek hi axios instance — har request me cookie (withCredentials) jaati hai
const api = axios.create({ baseURL: serverUrl, withCredentials: true, timeout: 20000 });

// Session expire hone pe kya karna hai, ye App batata hai (circular import se bachne ke liye)
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || "";
    if (error.response?.status === 401 && !url.includes("/api/auth/") && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  },
);

// Error se user-friendly message nikaalo
export const errorMessage = (error, fallback = "Something went wrong") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return "Server is taking too long. Please try again.";
  if (error?.request && !error.response) return "Can't reach the server. Check your connection.";
  return fallback;
};

export default api;
