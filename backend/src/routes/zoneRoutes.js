
/* Routes de gestion des zones */

const express = require("express");
const router = express.Router();

const {
  getAllZones,
  createZone
} = require("../controllers/zoneController");

const {
  verifyToken,
  verifyAdmin
} = require("../middleware/authMiddleware");

// ADMIN et USER : consulter les zones
router.get("/", verifyToken, getAllZones);

// ADMIN uniquement : créer une zone
router.post("/", verifyToken, verifyAdmin, createZone);

module.exports = router;
