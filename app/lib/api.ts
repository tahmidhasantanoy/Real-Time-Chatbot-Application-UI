import axios from "axios";

export const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// attach token automatically
API.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("access-token");
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});
