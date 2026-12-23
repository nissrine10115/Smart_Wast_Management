// استيراد الدالة المسؤولة عن إرسال الأوامر
const sendLedCommand = require("../services/commandService");

// إرسال أمر تشغيل أو إطفاء LED
const createCommand = async (req, res) => {
    try {
       
const { deviceId, type } = req.body;
// الحصول على معرف المستخدم من JWT

const userId = req.user.id;

        // التحقق من المعلومات الضرورية
        if (!deviceId || !userId || !type) {
            return res.status(400).json({
                message: "Informations manquantes !"
            });
        }

        // إرسال الأمر باستعمال Service
        const command = await sendLedCommand(deviceId, userId, type);

        // إرجاع النتيجة
        res.status(201).json({
            message: "Commande envoyée avec succès !",
            command
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de l'envoi de la commande",
            error: error.message
        });
    }
};

// تصدير Controller
module.exports = { createCommand };