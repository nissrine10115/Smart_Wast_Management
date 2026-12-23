// Importer Express pour créer les routes API
const express = require("express");

// Créer un routeur Express
const router = express.Router();

// Importer les fonctions du contrôleur des poubelles
const {
    getAllPoubelles,
    createPoubelle,
    updatePoubelle,
    deletePoubelle,
    emptyPoubelle
} = require("../controllers/poubelleController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

// ADMIN et USER : consulter les poubelles
router.get("/", verifyToken, getAllPoubelles);

// ADMIN uniquement : gérer les poubelles
router.post("/", verifyToken, verifyAdmin, createPoubelle);
router.put("/:id", verifyToken, verifyAdmin, updatePoubelle);
router.delete("/:id", verifyToken, verifyAdmin, deletePoubelle);

// ADMIN et USER : vider une poubelle
router.patch("/:id/empty", verifyToken, emptyPoubelle);

module.exports = router;