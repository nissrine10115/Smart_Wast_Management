import { apiRequest } from "./api";

// إرسال أمر تشغيل أو إطفاء LED
export const sendCommand = async (deviceId, type) => {
  return await apiRequest("/commands", {
    method: "POST",
    body: JSON.stringify({
      deviceId,
      type,
    }),
  });
};