/*----------Importataion--------------------------*/
// Importer le modèle Measurement pour enregistrer les mesures
const Measurement = require("../models/Measurement");
// Importer le modèle Device pour retrouver l'appareil ESP32
const Device = require("../models/Device");
// Importer le modèle Poubelle pour mettre à jour son taux de remplissage
const Poubelle = require("../models/Poubelle");
const checkFillLevel = require("./alertService");

//--------------------foncitons----------------------------

// Fonction qui enregistre une nouvelle mesure dans MongoDB
//- async : permet d'utiliser des opérations asynchrones.
const saveMeasurement = async (data) => {
    
    // Rechercher l'appareil qui a envoyé la mesure grâce à son identifiant
const device = await Device.findOne({ deviceId: data.deviceId });

// Vérifier si l'appareil existe dans MongoDB
if (!device) {
    throw new Error("Appareil introuvable !");
}

// ===============Rechercher la poubelle associée à cet appareil==================
const poubelle = await Poubelle.findById(device.poubelleId);
    // Vérifier si la poubelle existe
    //- if (!poubelle) : vérifie si aucune poubelle n'a été trouvée.
    // throw new Error() : signale une erreur.
    
    if (!poubelle) {
        throw new Error("Poubelle introuvable !");
    }
    // Mettre à jour l'état de l'ESP32
device.status = "ONLINE";

// Enregistrer la date de sa dernière communication
device.lastSeen = new Date();

// Sauvegarder les modifications de l'appareil
await device.save();


// ===========Créer une nouvelle mesure dans MongoDB==========
// new Measurement() : prépare un nouveau document.
//- fillLevel : contient le pourcentage de remplissage.
const measurement = new Measurement({
    poubelleId: device.poubelleId,
    deviceId: device._id,
    fillLevel: data.fillLevel,
    source: data.source
});


//======== Enregistrer la mesure dans la base de données============
await measurement.save();
// Mettre à jour le dernier taux de remplissage de la poubelle
poubelle.lastFillRate = data.fillLevel;

// Enregistrer la modification dans MongoDB
await poubelle.save();

// Vérifier si le seuil de remplissage est atteint
await checkFillLevel(poubelle._id, data.fillLevel);

// Retourner la mesure enregistrée
return measurement;
};
// Exporter la fonction pour l'utiliser dans mqttClient.js
module.exports = saveMeasurement;