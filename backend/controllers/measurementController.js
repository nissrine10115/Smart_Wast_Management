
const Measurement = require("../models/Measurement");

// Récupérer toutes les mesures enregistrées
const getAllMeasurements = async (req, res) => {
    try {
        const measurements = await Measurement.find()
            .populate("poubelleId")
            .populate("deviceId")
            .sort({ measuredAt: -1 });

        res.status(200).json(measurements);

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des mesures",
            error: error.message
        });
    }
};

module.exports = { getAllMeasurements };
