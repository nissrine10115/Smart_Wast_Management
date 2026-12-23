const jwt = require("jsonwebtoken");

// التحقق من هوية المستخدم
const verifyToken = (req, res, next) => {
    try {
        // Vérifier que la clé secrète JWT existe
if (!process.env.JWT_SECRET) {
    return res.status(500).json({
        message: "Configuration JWT manquante !"
    });
}
        // استخراج Token من الطلب
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Accès refusé : Token manquant !"
            });
        }

        const token = authHeader.split(" ")[1];

        // التحقق من صحة Token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // إضافة معلومات المستخدم إلى الطلب
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Token invalide ou expiré !"
        });
    }
};

// التحقق من صلاحية ADMIN
const verifyAdmin = (req, res, next) => {

    // Vérifier que l'utilisateur est authentifié
    if (!req.user) {
        return res.status(401).json({
            message: "Authentification requise !"
        });
    }

    // Vérifier le rôle ADMIN
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Accès interdit : réservé à l'administrateur !"
        });
    }

    next();
};

module.exports = {
    verifyToken,
    verifyAdmin
};