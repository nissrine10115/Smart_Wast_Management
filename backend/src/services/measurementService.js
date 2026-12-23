
/*---------- Importation --------------------------*/

// Importer le modèle Measurement
const Measurement = require("../models/Measurement");

// Importer le modèle Device
const Device = require("../models/Device");

// Importer le modèle Poubelle
const Poubelle = require("../models/Poubelle");

const checkFillLevel = require("./alertService");

//==================================================
// CALCUL DU TAUX DE REMPLISSAGE
//==================================================

// Points de calibration de la poubelle A
// Distance en cm et pourcentage de remplissage

const calibrationPoints = [
    { distance: 12.30, fillLevel: 0 },
    { distance: 7.20, fillLevel: 30 },
    { distance: 5.90, fillLevel: 50 },
    { distance: 2.32, fillLevel: 75 },
    { distance: 1.99, fillLevel: 90 }
];

// Calculer le remplissage à partir de la distance
const calculateFillLevel = (distance) => {

    // Vérifier la distance
    if (typeof distance !== "number" || !Number.isFinite(distance) || distance < 0) {
        throw new Error("Distance du capteur invalide !");
    }

    // Distance supérieure ou égale à la valeur de la poubelle vide
    if (distance >= 12.30) {
        return 0;
    }

    // Distance inférieure ou égale à notre dernière référence
    if (distance <= 1.99) {
        return 90;
    }

    // Trouver les deux points de calibration correspondants
    for (let i = 0; i < calibrationPoints.length - 1; i++) {

        const point1 = calibrationPoints[i];
        const point2 = calibrationPoints[i + 1];

        if (
            distance <= point1.distance &&
            distance >= point2.distance
        ) {

            // Interpolation entre les deux points
            const fillLevel =
                point1.fillLevel +
                ((point1.distance - distance) /
                (point1.distance - point2.distance)) *
                (point2.fillLevel - point1.fillLevel);

            return Math.round(fillLevel);
        }
    }

    return 0;
};


//==================================================
// ENREGISTREMENT D'UNE NOUVELLE MESURE
//==================================================

const saveMeasurement = async (data) => {

    // Rechercher l'appareil ESP32
    const device = await Device.findOne({
        deviceId: data.deviceId
    });

    if (!device) {
        throw new Error("Appareil introuvable !");
    }

    // Rechercher la poubelle associée
    const poubelle = await Poubelle.findById(device.poubelleId);

    if (!poubelle) {
        throw new Error("Poubelle introuvable !");
    }

    // Mettre à jour l'état de l'ESP32
    device.status = "ONLINE";
    device.lastSeen = new Date();

    await device.save();

    //==================================================
    // TRAITEMENT DE LA MESURE
    //==================================================

    let fillLevel;
    let distance = null;

    if (data.source === "real") {

        // Récupérer la distance envoyée par le HC-SR04
        distance = Number(data.distance);

        // Calculer le taux de remplissage
        fillLevel = calculateFillLevel(distance);

    } else if (data.source === "simulated") {

        // Conserver le fonctionnement des poubelles virtuelles
        fillLevel = Number(data.fillLevel);

        if (
            !Number.isFinite(fillLevel) ||
            fillLevel < 0 ||
            fillLevel > 100
        ) {
            throw new Error("Taux de remplissage invalide !");
        }

    } else {

        throw new Error("Source de mesure invalide !");
    }

    //==================================================
    // ENREGISTREMENT DANS MONGODB
    //==================================================

    const measurement = new Measurement({

        poubelleId: device.poubelleId,

        deviceId: device._id,

        distance: distance,

        fillLevel: fillLevel,

        source: data.source

    });

    await measurement.save();

    // Mettre à jour le taux de remplissage de la poubelle
    poubelle.lastFillRate = fillLevel;

    await poubelle.save();

    // Vérifier si le seuil d'alerte est atteint
    await checkFillLevel(poubelle._id, fillLevel);

    // Retourner la mesure enregistrée
    return measurement;
};


//==================================================
// EXPORTATION
//==================================================

module.exports = saveMeasurement;
