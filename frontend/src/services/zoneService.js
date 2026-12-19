import { apiRequest } from "./api";

// جلب جميع المناطق
export const getZones = async () => {
  return await apiRequest("/zones");
};