
const mongoose = require("mongoose");

// Création du schéma EmptyingRecord
const emptyingRecordSchema = new mongoose.Schema({

    // La poubelle qui a été vidéeCette relation 
    // permet de savoir quelle poubelle a été vidée.
    poubelleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Poubelle",
        required: true
    },

    // L'utilisateur responsable du vidage
    //Cette relation permet de savoir quel
    //  utilisateur est responsable du vidage.

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Niveau de remplissage avant le vidage
    fillLevelBefore: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },

    // Date et heure du vidage
    emptiedAt: {
        type: Date,
        default: Date.now
    }

});

// Création du modèle
const EmptyingRecord = mongoose.model("EmptyingRecord", emptyingRecordSchema);

module.exports = EmptyingRecord;
