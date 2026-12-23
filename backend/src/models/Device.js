
const mongoose = require("mongoose");

// Création du schéma Device
const deviceSchema = new mongoose.Schema({

    // Identifiant unique de l'ESP32
    deviceId: {
        type: String,
        required: true,
        unique: true//Cela signifie que deux appareils ne peuvent pas avoir le même deviceId
    },

    // Nom de l'appareil
    name: {
        type: String,
        required: true
    },

    // État de connexion de l'appareil
    status: {
        type: String,
        enum: ["ONLINE", "OFFLINE"],
        default: "OFFLINE"
    },

    // Date de la dernière communication
    lastSeen: {
        type: Date,
        default: null
    },

    // État de la LED
    ledState: {
        type: String,
        enum: ["ON", "OFF"],
        default: "OFF"
    },

    // Référence vers la poubelle associée
    poubelleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Poubelle",
        required: true
    }

});

// Création du modèle Device
const Device = mongoose.model("Device", deviceSchema);

// Exportation du modèle
module.exports = Device;
