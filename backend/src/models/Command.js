
const mongoose = require("mongoose");

// Création du schéma Command
const commandSchema = new mongoose.Schema({

    // L'appareil qui doit recevoir la commande
    // Cette relation indique quel ESP32 doit recevoir la commande.
    deviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
        required: true
    },

    // L'utilisateur qui a envoyé la commande
    // Cette relation permet de savoir quel utilisateur
    // a demandé l'exécution de la commande.
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Type de commande
    type: {
        type: String,
        enum: ["LED_ON", "LED_OFF", "AUTO"],
        required: true
    },

    // État de la commande
    status: {
        type: String,
        enum: ["PENDING", "SENT", "EXECUTED", "FAILED"],
        default: "PENDING"
    },

    // Date de création de la commande
    createdAt: {
        type: Date,
        default: Date.now
    },

    // Date d'exécution de la commande
    executedAt: {
        type: Date,
        default: null
    }

});

// Création du modèle
const Command = mongoose.model("Command", commandSchema);

module.exports = Command;
