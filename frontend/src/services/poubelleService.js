
import { apiRequest } from "./api";

// 1. جلب جميع poubelles
export const getPoubelles = async () => {
  return await apiRequest("/poubelles");
};

// 2. إضافة poubelle جديدة
export const createPoubelle = async (poubelleData) => {
  return await apiRequest("/poubelles", {
    method: "POST",
    body: JSON.stringify(poubelleData),
  });
};

// 3. تعديل poubelle
export const updatePoubelle = async (id, poubelleData) => {
  return await apiRequest(`/poubelles/${id}`, {
    method: "PUT",
    body: JSON.stringify(poubelleData),
  });
};

// 4. حذف poubelle
export const deletePoubelle = async (id) => {
  return await apiRequest(`/poubelles/${id}`, {
    method: "DELETE",
  });
};

// 5. إفراغ poubelle
export const emptyPoubelle = async (id) => {
  return await apiRequest(`/poubelles/${id}/empty`, {
    method: "PATCH",
  });
};
