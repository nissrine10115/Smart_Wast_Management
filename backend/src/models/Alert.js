
const mongoose = require("mongoose");

// Création du schéma Alert
const alertSchema = new mongoose.Schema({

    // La poubelle concernée par l'alerte
    //Chaque alerte doit identifier la poubelle concernée.
    poubelleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Poubelle",
        required: true
    },

    // Type d'alerte
    type: {
        type: String,
        enum: ["THRESHOLD_REACHED", "DEVICE_OFFLINE"],
        required: true
    },

    // Niveau de remplissage au moment de l'alerte
    fillLevel: {
        type: Number,
        min: 0,
        max: 100,
        default: null
    },

    // État de l'alerte
    status: {
        type: String,
        enum: ["ACTIVE", "CLOSED"],
        default: "ACTIVE"
    },

    // Date de création de l'alerte
    createdAt: {
        type: Date,
        default: Date.now
    },

    // Date de clôture de l'alerte
    closedAt: {
        type: Date,
        default: null
    }

});

// Création du modèle
const Alert = mongoose.model("Alert", alertSchema);

module.exports = Alert;
