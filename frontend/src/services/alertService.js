import { apiRequest } from "./api";

// 1. جلب جميع التنبيهات
export const getAlerts = async () => {
  return await apiRequest("/alerts");
};

// 2. إغلاق تنبيه
export const closeAlert = async (id) => {
  return await apiRequest(`/alerts/${id}/close`, {
    method: "PATCH",
  });
};