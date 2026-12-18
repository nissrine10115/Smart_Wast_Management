// Importer Express pour créer les routes API
const express = require("express");

// Créer un routeur Express
const router = express.Router();

// Importer les fonctions du contrôleur des poubelles
const {
    getAllPoubelles,
    createPoubelle,
    updatePoubelle,
    deletePoubelle
} = require("../controllers/poubelleController");

// Route pour récupérer toutes les poubelles
router.get("/", getAllPoubelles);//router.get() : recevoir une demande de lecture.

// Route pour ajouter une nouvelle poubelle
router.post("/", createPoubelle);//router.post() : recevoir une demande de création.

// Route pour modifier une poubelle par son identifiant
router.put("/:id", updatePoubelle);//- router.put() : recevoir une demande de modification.

// Route pour supprimer une poubelle par son identifiant
router.delete("/:id", deletePoubelle);//- router.delete() : recevoir une demande de suppression.

// Exporter le routeur pour l'utiliser dans server.js
module.exports = router;