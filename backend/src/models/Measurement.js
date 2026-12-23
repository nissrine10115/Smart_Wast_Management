
const mongoose = require("mongoose");

// Création du schéma Measurement
const measurementSchema = new mongoose.Schema({

    // La poubelle concernée par la mesure
    //poubelleId : obligatoire, car chaque mesure concerne une poubelle, même virtuelle.
    //Chaque mesure doit être liée à une poubelle précise.
    poubelleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Poubelle",
        required: true
    },
//deviceId : facultatif, car seules les mesures de la poubelle physique A proviennent de l'ESP32. Les poubelles B et C sont simulées.
    // L'appareil qui a envoyé la mesure (facultatif pour les poubelles virtuelles)
    deviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
        default: null
    },

    // Pourcentage de remplissage de la poubelle
    //fillLevel accepte uniquement les valeurs entre 0 et 100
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
`   `