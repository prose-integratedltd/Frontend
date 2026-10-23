import axios from "axios";
import { setupAuthInterceptor, setupPasswordExpiredInterceptor, setupRetryInterceptor } from "./interceptors";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT,
  headers: { "Content-Type": "application/json" },
  timeout: Number(import.meta.env.VITE_API_TIMEOUT),
  withCredentials: true,
});

setupAuthInterceptor(api);
setupRetryInterceptor(api);
setupPasswordExpiredInterceptor(api);
export default api;
