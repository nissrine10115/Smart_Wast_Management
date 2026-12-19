import { apiRequest } from "./api";

// جلب جميع سجلات جمع النفايات وإفراغ poubelles
export const getCollections = async () => {
  return await apiRequest("/emptying-records");
};