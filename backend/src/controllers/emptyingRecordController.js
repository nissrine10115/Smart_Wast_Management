const EmptyingRecord = require("../models/EmptyingRecord");

// Récupérer tous les historiques de vidage
const getAllEmptyingRecords = async (req, res) => {
    try {
       const records = await EmptyingRecord.find()
    .populate({
        path: "poubelleId",
        populate: {
            path: "zoneId"
        }
    })
    .populate("userId")
    .sort({ emptiedAt: -1 });
        res.status(200).json(records);

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des historiques",
            error: error.message
        });
    }
};

module.exports = { getAllEmptyingRecords };