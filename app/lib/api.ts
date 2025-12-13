import axios from "axios";

export const API = axios.create({
  baseURL: "http://localhost:5000/api",
  // baseURL: "https://real-time-chatbot-application-socke.vercel.app/api",
});

// attach token automatically
API.interceptors.request.use((config) => {
  try {
    const accessToken = localStorage.getItem("access-token");
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  } catch (error) {}
  return config;
});
