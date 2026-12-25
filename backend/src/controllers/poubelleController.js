
/*
=========================================================
Fichier : poubelleController.js

Rôle :
Ce fichier contient les fonctions qui permettent de gérer
les opérations liées aux poubelles dans le système
Smart Waste Management.

Il permet de :
- Récupérer toutes les poubelles.
- Ajouter une nouvelle poubelle.
- Modifier les informations d'une poubelle.
- Supprimer une poubelle.
- Vider une poubelle et enregistrer l'opération dans
  la collection EmptyingRecord.
- Remettre le niveau de remplissage à zéro.
- Fermer les alertes de seuil actives après le vidage.

Les fonctions communiquent avec MongoDB à travers les
modèles Mongoose et envoient les réponses au frontend
au format JSON.

=========================================================
*/
const EmptyingRecord = require("../models/EmptyingRecord");
const Alert = require("../models/Alert");
// Importer le modèle Poubelle
const Poubelle = require("../models/Poubelle");
const mongoose = require("mongoose");

// Récupérer toutes les poubelles
const getAllPoubelles = async (req, res) => {
    try {
        // Rechercher toutes les poubelles dans MongoDB
const poubelles = await Poubelle.find().populate("zoneId");
        // Envoyer les poubelles au format JSON avec le statut 200
        res.status(200).json(poubelles);

    } catch (error) {
        // Gérer les erreurs lors de la récupération
        res.status(500).json({
            message: "Erreur lors de la récupération des poubelles",
            error: error.message
        });
    }
};
// Ajouter une nouvelle poubelle dans MongoDB
const createPoubelle = async (req, res) => {
    try {
        // Récupérer les informations envoyées dans le corps de la requête
        const { name, type, zoneId ,threshold, mode } = req.body;

        // Créer une nouvelle poubelle dans MongoDB
        const nouvellePoubelle = await Poubelle.create({
            name,
            type,
            zoneId,
            threshold,
            mode
        });

        // Envoyer la nouvelle poubelle avec le statut 201 (création réussie)
        res.status(201).json(nouvellePoubelle);

    } catch (error) {
        // Gérer les erreurs lors de la création
        res.status(400).json({
            message: "Erreur lors de la création de la poubelle",
            error: error.message
        });
    }
};
// Modifier une poubelle existante dans MongoDB
const updatePoubelle = async (req, res) => {
    try {
    

        // Vérifier si l'identifiant est valide
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Identifiant de poubelle invalide !"
            });
        }

        // Récupérer l'identifiant de la poubelle depuis l'URL
        const { id } = req.params;

        // Récupérer les nouvelles informations envoyées par le client
        const { name, type, state, threshold, zoneId } = req.body;

        // Rechercher la poubelle et mettre à jour ses informations
        const poubelleModifiee = await Poubelle.findByIdAndUpdate(
            id,
            { name, type, state, threshold, zoneId },
            { new: true, runValidators: true }
        );
 //- new: true : retourne la version modifiée.
//- runValidators: true : vérifie les règles du modèle pendant la modification.


        // Vérifier si la poubelle existe
        if (!poubelleModifiee) {
            return res.status(404).json({
                message: "Poubelle introuvable"
            });
        }

        // Envoyer la poubelle modifiée au client
        res.status(200).json(poubelleModifiee);

    } catch (error) {
        // Gérer les erreurs lors de la modification
        res.status(400).json({
            message: "Erreur lors de la modification de la poubelle",
            error: error.message
        });
    }
};
// Supprimer une poubelle de MongoDB
const deletePoubelle = async (req, res) => {
    try {
        // Vérifier si l'identifiant est valide
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Identifiant de poubelle invalide !"
            });
        }
        // Récupérer l'identifiant de la poubelle depuis l'URL
        const { id } = req.params;

        // Rechercher la poubelle par son identifiant et la supprimer
        const poubelleSupprimee = await Poubelle.findByIdAndDelete(id);

        // Vérifier si la poubelle existe
        if (!poubelleSupprimee) {
            return res.status(404).json({
                message: "Poubelle introuvable"
            });
        }

        // Confirmer la suppression au client
        res.status(200).json({
            message: "Poubelle supprimée avec succès"
        });

    } catch (error) {
        // Gérer les erreurs lors de la suppression
        res.status(400).json({
            message: "Erreur lors de la suppression de la poubelle",
            error: error.message
        });
    }
};


// Vider une poubelle
const emptyPoubelle = async (req, res) => {
    try {
        // Vérifier si l'identifiant est valide
if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
        message: "Identifiant de poubelle invalide !"
    });
}
        // Récupérer l'identifiant de la poubelle
        const poubelleId = req.params.id;

        // Récupérer l'identifiant de l'utilisateur depuis le JWT
        const userId = req.user.id;
  
        // Rechercher la poubelle
        const poubelle = await Poubelle.findById(poubelleId);

        if (!poubelle) {
            return res.status(404).json({
                message: "Poubelle introuvable !"
            });
        }

        // Enregistrer le niveau de remplissage avant le vidage
        const record = new EmptyingRecord({
            poubelleId: poubelle._id,
            userId: userId,
            fillLevelBefore: poubelle.lastFillRate
        });

        await record.save();

        // Remettre le niveau de remplissage à zéro
        poubelle.lastFillRate = 0;
        await poubelle.save();

        // Fermer les alertes de seuil encore actives
        await Alert.updateMany(
            {
                poubelleId: poubelle._id,
                type: "THRESHOLD_REACHED",
                status: "ACTIVE"
            },
            {
                status: "CLOSED",
                closedAt: new Date()
            }
        );

        // Envoyer la réponse
        res.status(200).json({
            message: "Poubelle vidée avec succès !",
            record
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors du vidage",
            error: error.message
        });
    }
};

// Exporter la fonction pour pouvoir l'utiliser dans les routes
module.exports = { getAllPoubelles, createPoubelle, updatePoubelle, deletePoubelle, emptyPoubelle };
//- Poubelle.find() → récupérer les poubelles.
//- Poubelle.create() → ajouter une poubelle.
//- res.status(201).json() → envoyer une réponse au client