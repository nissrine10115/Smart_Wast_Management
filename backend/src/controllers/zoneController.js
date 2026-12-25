
const Zone = require("../models/zone");

// Récupérer toutes les zones
const getAllZones = async (req, res) => {
    try {
        const zones = await Zone.find();

        res.status(200).json(zones);

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des zones",
            error: error.message
        });
    }
};

// Créer une nouvelle zone (ADMIN uniquement)
const createZone = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !description) {
            return res.status(400).json({
                message: "Le nom et la description sont obligatoires"
            });
        }

        const existingZone = await Zone.findOne({ name });

        if (existingZone) {
            return res.status(409).json({
                message: "Cette zone existe déjà"
            });
        }

        const zone = await Zone.create({
            name,
            description
        });

        res.status(201).json({
            message: "Zone créée avec succès",
            zone
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de la zone",
            error: error.message
        });
    }
};

module.exports = {
    getAllZones,
    createZone
};
