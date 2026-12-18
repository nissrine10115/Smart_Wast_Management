
// Importer le client MQTT pour connecter le Backend à Mosquitto
const mqttClient = require("./mqtt/mqttClient");


// Charger les variables d'environnement depuis .env
require("dotenv").config();

// Importer Express
const express = require("express");

// Importer la connexion à MongoDB
const connectDB = require("./config/db");

// Importer les routes des poubelles
const poubelleRoutes = require("./routes/poubelleRoutes");

// Créer l'application Express
const app = express();

// Définir le port du serveur
const PORT = process.env.PORT || 3000;

// Autoriser la réception des données JSON
app.use(express.json());

// Activer les routes API des poubelles
app.use("/api/poubelles", poubelleRoutes);

// Route de test
app.get("/", (req, res) => {
    res.send("Smart Waste Management - Backend fonctionne !");
});

// Démarrer le serveur après la connexion à MongoDB
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
};

// Lancer le serveur
startServer();