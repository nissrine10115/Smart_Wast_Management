// Il contiendra le code qui permettra à notre Backend
// Node.js de se connecter au broker Mosquitto
// et de recevoir les messages des poubelles.

// Importer la bibliothèque MQTT pour communiquer avec Mosquitto
const mqtt = require("mqtt");
// Importer la fonction qui enregistre les mesures dans MongoDB
const saveMeasurement = require("../services/measurementService");

// Se connecter au broker Mosquitto installé sur notre ordinateur
const client = mqtt.connect(
    process.env.MQTT_URL || "mqtt://localhost:1883"
);
// Vérifier si la connexion avec Mosquitto est réussie
client.on("connect", () => {
    console.log("Connexion MQTT réussie !");

    // S'abonner au topic qui reçoit les mesures de la Poubelle A
    client.subscribe("swm-team13-demo-7f3a91c2/binA/measurement", (error) => {

        // Vérifier si l'abonnement a réussi
        if (!error) {
            console.log("Backend abonné au topic de la Poubelle A !");
        }
    });
});

// Détecter et afficher les erreurs de connexion MQTT
client.on("error", (error) => {
    console.error("Erreur MQTT :", error.message);
});//------------------------------------------
// Écouter les messages reçus depuis les poubelles
client.on("message", (topic, message) => {

    try {
        // Convertir le message reçu en texte
        const messageText = message.toString();

        // Convertir le texte en objet JavaScript
        const data = JSON.parse(messageText);
        //verifier  que le topic est bien celui attenedu pour la poubelle A,sinon afficher un message d'erreur et ne pas traiter le message .
        if (topic !== "smartwaste/binA/measurement") {
    console.error("Topic inattendu :", topic);
    return;
}

       // Vérifier les informations obligatoires et leurs types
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

        // Afficher les informations reçues
        console.log("Topic reçu :", topic);
        console.log("Données reçues :", data);
        // Appeler le service pour enregistrer la mesure reçue dans MongoDB
         saveMeasurement(data)
    .then((measurement) => {//s'exécute si l'enregistrement réussit.
        console.log("Mesure enregistrée avec succès :", measurement);
    })
    .catch((error) => {
        console.error("Erreur lors de l'enregistrement :", error.message);
    });
    } catch (error) {//récupère l'erreur si l'enregistrement échoue.
        console.error("Erreur : message JSON invalide !");
    }
});
// Exporter le client MQTT pour l'utiliser dans les autres fichiers
module.exports = client;