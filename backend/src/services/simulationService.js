
const Poubelle = require("../models/Poubelle");
const Measurement = require("../models/Measurement");
const checkFillLevel = require("./alertService");

// Générer une mesure pour chaque poubelle virtuelle
const simulateMeasurements = async () => {
    try {
        const poubelles = await Poubelle.find({
            mode: "SIMULATED",
            state: "ACTIVE"
        });

        for (const poubelle of poubelles) {

            // Faire évoluer progressivement le remplissage
            const variation = Math.floor(Math.random() * 6) + 1;

            let newFillLevel = poubelle.lastFillRate + variation;

            // Recommencer à 0 après avoir atteint 100 %
            if (newFillLevel > 100) {
                newFillLevel = 0;
            }

            // Enregistrer la mesure dans MongoDB
            const measurement = new Measurement({
                poubelleId: poubelle._id,
                deviceId: null,
                distance: null,
                fillLevel: newFillLevel,
                source: "simulated"
            });

            await measurement.save();

            // Mettre à jour le dernier taux de remplissage
            poubelle.lastFillRate = newFillLevel;
            await poubelle.save();

            // Vérifier si une alerte doit être déclenchée
            await checkFillLevel(poubelle._id, newFillLevel);

            console.log(
                `Simulation ${poubelle.name}: ${newFillLevel}%`
            );
        }

    } catch (error) {
        console.error("Erreur de simulation :", error.message);
    }
};

module.exports = simulateMeasurements;
