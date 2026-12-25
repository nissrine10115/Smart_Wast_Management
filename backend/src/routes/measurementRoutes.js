
const express = require("express");
const router = express.Router();

const {
    getAllMeasurements,
    deleteAllMeasurements
} = require("../controllers/measurementController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

// ADMIN et USER : consulter les mesures
router.get("/", verifyToken, getAllMeasurements);

// ADMIN uniquement : supprimer tout l'historique
router.delete("/", verifyToken, verifyAdmin, deleteAllMeasurements);

module.exports = router;
