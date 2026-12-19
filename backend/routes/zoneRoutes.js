
/* Cette route permettra au frontend de récupérer les zones. */

const express = require("express");
const router = express.Router();

const { getAllZones } = require("../controllers/zoneController");

// Importer le middleware d'authentification
const { verifyToken } = require("../middleware/authMiddleware");

// ADMIN et USER : consulter les zones
router.get("/", verifyToken, getAllZones);

module.exports = router;
