/*========le fichier alertService.js contient la logique métier pour gérer les alertes dans le système de gestion des déchets intelligents.*/
// Importer le modèle Alert
const Alert = require("../models/Alert");

// Importer le modèle Poubelle
const Poubelle = require("../models/Poubelle");


// Fonction pour vérifier si une poubelle atteint son seuil
const checkFillLevel = async (poubelleId, fillLevel) => {

    // Rechercher la poubelle dans MongoDB
    const poubelle = await Poubelle.findById(poubelleId);

    // Vérifier si la poubelle existe
    if (!poubelle) {
        throw new Error("Poubelle introuvable !");
    }

    // Vérifier si le taux atteint le seuil défini
    if (fillLevel >= poubelle.threshold) {

        // Vérifier s'il existe déjà une alerte active
        const existingAlert = await Alert.findOne({
            poubelleId: poubelleId,
            type: "THRESHOLD_REACHED",
            status: "ACTIVE"
        });

        // Créer une alerte uniquement si aucune alerte active n'existe
        if (!existingAlert) {
            const alert = new Alert({
                poubelleId: poubelleId,
                type: "THRESHOLD_REACHED",
                fillLevel: fillLevel
            });

            await alert.save();
            console.log("Nouvelle alerte créée !");
        }
    }
};

// Exporter la fonction
module.exports = checkFillLevel;