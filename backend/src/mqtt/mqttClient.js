
// Importer la bibliothèque MQTT
const mqtt = require("mqtt");

// Importer le service qui enregistre les mesures dans MongoDB
const saveMeasurement = require("../services/measurementService");

// Importer le modèle Device
const Device = require("../models/Device");

// Connexion au broker MQTT
const client = mqtt.connect(
    process.env.MQTT_URL || "mqtt://localhost:1883"
);

// Topic de réception des mesures de la Poubelle A
const measurementTopic =
    "swm-team13-demo-7f3a91c2/binA/measurement";

// Topic de réception des statuts de la Poubelle A
const statusTopic =
    "swm-team13-demo-7f3a91c2/binA/status";

// Vérifier la connexion MQTT
client.on("connect", () => {
    console.log("Connexion MQTT réussie !");

    client.subscribe(
        [measurementTopic, statusTopic],
        (error) => {
            if (error) {
                console.error("Erreur abonnement MQTT :", error.message);
            } else {
                console.log(
                    "Backend abonné aux topics Measurement et Status !"
                );
            }
        }
    );
});

// Détecter les erreurs MQTT
client.on("error", (error) => {
    console.error("Erreur MQTT :", error.message);
});

// Recevoir les messages MQTT
client.on("message", async (topic, message) => {

    // Convertir le message reçu en texte
    const messageText = message.toString().trim();

    // Afficher les informations brutes du message
    console.log("--------------------------");
    console.log("TOPIC RECU :", topic);
    console.log("MESSAGE RECU :", JSON.stringify(messageText));

    try {

        // 1. Traiter le statut ONLINE / OFFLINE de l'ESP32
        if (topic === statusTopic) {

            const status = messageText.toUpperCase();

            if (!["ONLINE", "OFFLINE"].includes(status)) {
                console.error("Statut invalide :", messageText);
                return;
            }

            const update = {
                status: status
            };

            if (status === "ONLINE") {
                update.lastSeen = new Date();
            }

            const device = await Device.findOneAndUpdate(
                { deviceId: "ESP32_A" },
                { $set: update },
                { new: true }
            );

            if (!device) {
                console.error("ESP32_A introuvable dans MongoDB !");
                return;
            }

            console.log(
                "Statut ESP32 mis à jour :",
                device.status
            );

            return;
        }

        // 2. Vérifier le topic des mesures
        if (topic !== measurementTopic) {
            console.error("Topic inattendu :", topic);
            return;
        }

        // Convertir le JSON en objet JavaScript
        const data = JSON.parse(messageText);

        // Vérifier les données obligatoires
        if (
            typeof data.deviceId !== "string" ||
            data.deviceId.trim() === "" ||
            typeof data.fillLevel !== "number" ||
            !Number.isFinite(data.fillLevel) ||
            data.fillLevel < 0 ||
            data.fillLevel > 100 ||
            !["real", "simulated"].includes(data.source)
        ) {
            console.error("Données de mesure invalides !");
            return;
        }

        // Afficher les données reçues
        console.log("Topic reçu :", topic);
        console.log("Données reçues :", data);

        // Enregistrer la mesure dans MongoDB
        const measurement = await saveMeasurement(data);

        console.log(
            "Mesure enregistrée avec succès :",
            measurement
        );

    } catch (error) {
        console.error(
            "Erreur traitement MQTT :",
            error.message
        );
    }
});

// Exporter le client MQTT
module.exports = client;
