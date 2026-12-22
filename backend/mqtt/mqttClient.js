
// Importer la bibliothèque MQTT
const mqtt = require("mqtt");

// Importer le service qui enregistre les mesures dans MongoDB
const saveMeasurement = require("../services/measurementService");

// Connexion au broker MQTT
const client = mqtt.connect(
    process.env.MQTT_URL || "mqtt://localhost:1883"
);

// Topic de réception des mesures de la Poubelle A
const measurementTopic = "swm-team13-demo-7f3a91c2/binA/measurement";

// Vérifier la connexion MQTT
client.on("connect", () => {
    console.log("Connexion MQTT réussie !");

    client.subscribe(measurementTopic, (error) => {
        if (error) {
            console.error("Erreur abonnement MQTT :", error.message);
        } else {
            console.log("Backend abonné au topic de la Poubelle A !");
        }
    });
});

// Détecter les erreurs MQTT
client.on("error", (error) => {
    console.error("Erreur MQTT :", error.message);
});

// Recevoir les messages MQTT
client.on("message", (topic, message) => {

    // Convertir le message reçu en texte
    const messageText = message.toString();

    // Afficher les informations brutes du message
    console.log("--------------------------");
    console.log("TOPIC RECU :", topic);
    console.log("MESSAGE RECU :", JSON.stringify(messageText));

    try {
        // Vérifier le topic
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
        saveMeasurement(data)
            .then((measurement) => {
                console.log(
                    "Mesure enregistrée avec succès :",
                    measurement
                );
            })
            .catch((error) => {
                console.error(
                    "Erreur lors de l'enregistrement :",
                    error.message
                );
            });

    } catch (error) {
        console.error("ERREUR JSON :", error.message);
    }
});

// Exporter le client MQTT
module.exports = client;
