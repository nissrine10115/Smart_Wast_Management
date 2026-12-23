const express = require("express");
const router = express.Router();

const {
    getAllMeasurements
} = require("../controllers/measurementController");

// Importer le middleware d'authentification
const { verifyToken } = require("../middleware/authMiddleware");

// ADMIN et USER : consulter toutes les mesures
router.get("/", verifyToken, getAllMeasurements);

module.exports = router;