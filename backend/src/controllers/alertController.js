/*=========Le fichier alertController.js sert d'intermédiaire entre 
les routes API et la base de données MongoDB.
Son rôle principal est de gérer les demandes concernant les alertes=======*/
/*============Importation des modules nécessaires ===================*/

// Importer le modèle Alert
const Alert = require("../models/Alert");

// Récupérer toutes les alertes
const getAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find()
            .populate("poubelleId");

        res.status(200).json(alerts);

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des alertes",
            error: error.message
        });
    }
};

// Fermer une alerte
const closeAlert = async (req, res) => {
    try {
        // Rechercher l'alerte grâce à son ID
        const alert = await Alert.findById(req.params.id);

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable !"
            });
        }

        // Modifier le statut de l'alerte
        alert.status = "CLOSED";

        // Enregistrer la date de fermeture
        alert.closedAt = new Date();

        await alert.save();

        res.status(200).json({
            message: "Alerte fermée avec succès",
            alert
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la fermeture",
            error: error.message
        });
        
    }
};
// Exporter la fonction
module.exports = { getAlerts,closeAlert };