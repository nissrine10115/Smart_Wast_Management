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

module.exports = { getAllZones };