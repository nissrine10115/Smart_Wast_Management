
import { apiRequest } from "./api";

// جلب جميع القياسات
export const getMeasurements = async () => {
  return await apiRequest("/measurements");
};

// حذف جميع القياسات (ADMIN فقط)
export const deleteAllMeasurements = async () => {
  return await apiRequest("/measurements", {
    method: "DELETE",
  });
};
