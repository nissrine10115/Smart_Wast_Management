const express = require("express");
const router = express.Router();

// Importer le contrôleur
const {
    getAllEmptyingRecords
} = require("../controllers/emptyingRecordController");

// Importer le middleware d'authentification
const { verifyToken } = require("../middleware/authMiddleware");

// ADMIN et USER : consulter l'historique de vidage
router.get("/", verifyToken, getAllEmptyingRecords);

module.exports = router;