// Il contiendra le code qui permettra à notre Backend
// Node.js de se connecter au broker Mosquitto
// et de recevoir les messages des poubelles.

// Importer la bibliothèque MQTT pour communiquer avec Mosquitto
const mqtt = require("mqtt");

// Se connecter au broker Mosquitto installé sur notre ordinateur
const client = mqtt.connect("mqtt://localhost:1883");

// Vérifier si la connexion avec Mosquitto est réussie
client.on("connect", () => {
    console.log("Connexion MQTT réussie !");

    // S'abonner au topic qui reçoit les mesures de la Poubelle A
    client.subscribe("smartwaste/binA/measurement", (error) => {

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

    // Convertir le message reçu en texte
    const messageText = message.toString();
    // Convertir le texte reçu en objet JavaScript
  const data = JSON.parse(messageText);

    // Afficher le topic et le contenu du message
    // Afficher le topic reçu
console.log("Topic reçu :", topic);

// Afficher les informations extraites du JSON
console.log("Identifiant de la poubelle :", data.binId);
console.log("Taux de remplissage :", data.fillLevel);
console.log("Source de la mesure :", data.source);
});
// Exporter le client MQTT pour l'utiliser dans les autres fichiers
module.exports = client;