// /stocke cette bibliothèque dans une constante appelée mongoose.
const mongoose = require("mongoose");//mporte la bibliothèque Mongoose.

const poubelleSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    type: { 
        type: String,
        enum: ["PLASTIC", "PAPER", "ORGANIC", "GENERAL"],//enum permet de limiter les valeurs possibles.
        required: true
    },
//Cet attribut représente l'état de la poubelle.
    state: {
        type: String,
        enum: ["ACTIVE", "INACTIVE", "OFFLINE"],
        default: "ACTIVE"//Si nous créons une poubelle sans préciser son état, Mongoose lui attribuera automatiquement :state: "ACTIVE"
    },
    // Mode de fonctionnement : réel ou simulé
    mode: {
        type: String,
        enum: ["REAL", "SIMULATED"],
        default: "SIMULATED"
    },
//Il représente le seuil de remplissage à partir duquel une alerte doit être déclenchée.
     threshold: {
        type: Number,
        default: 80
    },
//Il représente le dernier taux de remplissage connu.
    lastFillRate:{
        type: Number,
        default: 0
    },
// /Il permet de relier une poubelle à une zone.=>Elle signifie que 
// chaque poubelle doit être associée à une zone existante.
    zoneId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Zone",
        required: true
    }

});

const Poubelle = mongoose.model("Poubelle", poubelleSchema);

module.exports = Poubelle;
