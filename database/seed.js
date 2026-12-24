
const mongoose = require("mongoose");
const path = require("path");

// Chargement du fichier .env du backend
require("dotenv").config({
    path: path.join(__dirname, "../backend/.env")
});

const Zone = require("../backend/src/models/zone");
const Poubelle = require("../backend/src/models/Poubelle");
const Device = require("../backend/src/models/Device");

async function seedDatabase() {
    // Protection : aucune insertion sans confirmation explicite
    if (process.env.RUN_SEED !== "YES_I_UNDERSTAND") {
        console.log("Seed désactivé.");
        console.log("Aucune donnée n'a été ajoutée.");
        return;
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connexion MongoDB réussie.");

        // Création des zones uniquement si elles n'existent pas
        const zonesData = [
            {
                name: "Zone Démonstration A",
                description: "Zone de démonstration A"
            },
            {
                name: "Zone Démonstration B",
                description: "Zone de démonstration B"
            }
        ];

        const zones = [];

        for (const data of zonesData) {
            let zone = await Zone.findOne({ name: data.name });

            if (!zone) {
                zone = await Zone.create(data);
            }

            zones.push(zone);
        }

        // Création des poubelles de démonstration
        const binsData = [
            {
                name: "Poubelle Démo A",
                type: "PLASTIC",
                zoneId: zones[0]._id
            },
            {
                name: "Poubelle Démo B",
                type: "PAPER",
                zoneId: zones[1]._id
            }
        ];

        const bins = [];

        for (const data of binsData) {
            let bin = await Poubelle.findOne({ name: data.name });

            if (!bin) {
                bin = await Poubelle.create(data);
            }

            bins.push(bin);
        }

        // Création d'un appareil de démonstration
        const existingDevice = await Device.findOne({
            deviceId: "ESP32-DEMO-001"
        });

        if (!existingDevice) {
            await Device.create({
                deviceId: "ESP32-DEMO-001",
                name: "ESP32 Démonstration",
                poubelleId: bins[0]._id
            });
        }

        console.log("Données de démonstration préparées.");

    } catch (error) {
        console.error("Erreur :", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
