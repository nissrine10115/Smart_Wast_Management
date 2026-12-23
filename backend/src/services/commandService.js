// استيراد نموذج Command لتسجيل الأوامر في MongoDB
const Command = require("../models/Command");

// استيراد نموذج Device للبحث عن جهاز ESP32
const Device = require("../models/Device");

// استعمال اتصال MQTT الموجود في المشروع
const mqttClient = require("../mqtt/mqttClient");

// إرسال أمر تشغيل أو إطفاء LED
const sendLedCommand = async (deviceId, userId, type) => {

    // التحقق من نوع الأمر
    if (!["LED_ON", "LED_OFF"].includes(type)) {
        throw new Error("Type de commande invalide !");
    }

    // البحث عن الجهاز باستعمال معرفه ESP32_A
    const device = await Device.findOne({ deviceId });

    if (!device) {
        throw new Error("Appareil introuvable !");
    }

    // إنشاء سجل للأمر في قاعدة البيانات
    const command = new Command({
        deviceId: device._id,
        userId,
        type,
        status: "PENDING"
    });

    await command.save();

    try {
        // التأكد من أن اتصال MQTT متوفر
        if (!mqttClient.connected) {
            throw new Error("Connexion MQTT indisponible !");
        }

        // تحويل الأمر إلى JSON
        const payload = JSON.stringify({
            command: type
        });

        // إرسال الأمر إلى ESP32 عبر MQTT
        await new Promise((resolve, reject) => {
            mqttClient.publish(
                "swm-team13-demo-7f3a91c2/binA/command",
                payload,
                (error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                }
            );
        });

        // تحديث حالة الأمر بعد إرساله
        command.status = "SENT";
        await command.save();

        return command;

    } catch (error) {

        // تسجيل فشل الإرسال
        command.status = "FAILED";
        await command.save();

        throw error;
    }
};

// تصدير الدالة لاستعمالها في Controller
module.exports = sendLedCommand;