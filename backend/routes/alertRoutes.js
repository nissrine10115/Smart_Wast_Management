/* Ce fichier définit les routes API pour récupérer
   et fermer les alertes du système Smart Waste Management. */
   
// Importer Express
const express = require("express");
// Créer un routeur
const router = express.Router();


// Importer le contrôleur des alertes
const { getAlerts ,closeAlert} = require("../controllers/alertController");

// Importer les middlewares d'authentification
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// ADMIN et USER : consulter les alertes
router.get("/", verifyToken, getAlerts);

// ADMIN uniquement : fermer une alerte
router.patch("/:id/close", verifyToken, verifyAdmin, closeAlert);

module.exports = router;