
const mongoose = require("mongoose");

// Création du schéma Measurement
const measurementSchema = new mongoose.Schema({

    // La poubelle concernée par la mesure
    poubelleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Poubelle",
        required: true
    },

    // L'appareil qui a envoyé la mesure
    deviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
        default: null
    },

    // Distance mesurée par le capteur HC-SR04 (en cm)
    // Facultative pour les poubelles simulées
    distance: {
        type: Number,
        min: 0,
        default: null
    },

    // Pourcentage de remplissage de la poubelle
    fillLevel: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },

    // Origine de la mesure : réelle ou simulée
    source: {
        type: String,
        enum: ["real", "simulated"],
        required: true
    },

    // Date et heure de la mesure
    measuredAt: {
        type: Date,
        default: Date.now
    }

});

// Création du modèle
const Measurement = mongoose.model("Measurement", measurementSchema);

module.exports = Measurement;
