import { apiRequest } from "./api";

// جلب جميع قياسات مستوى امتلاء poubelles
export const getMeasurements = async () => {
  return await apiRequest("/measurements");
};