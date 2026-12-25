
/*========
Le fichier server.js est le point d'entrée du backend du système
de gestion des déchets intelligents.
Il configure et démarre le serveur Express, établit la connexion
à MongoDB et intègre les routes API.
========*/

// Charger les variables d'environnement depuis .env
require("dotenv").config();

// Importer le client MQTT
const mqttClient = require("./src/mqtt/mqttClient");

// Importer Express
const express = require("express");

// Importer CORS
const cors = require("cors");

// Importer la connexion à MongoDB
const connectDB = require("./src/config/db");

// Importer les routes
const poubelleRoutes = require("./src/routes/poubelleRoutes");
const alertRoutes = require("./src/routes/alertRoutes");
const commandRoutes = require("./src/routes/commandRoutes");
const measurementRoutes = require("./src/routes/measurementRoutes");
const simulateMeasurements = require("./src/services/simulationService");
const emptyingRecordRoutes = require("./src/routes/emptyRecordRoutes");
const zoneRoutes = require("./src/routes/zoneRoutes");
const authRoutes = require("./src/routes/authRoutes");


// Créer l'application Express
const app = express();

// Définir le port du serveur
const PORT = process.env.PORT || 3000;

// Autoriser la communication avec React (Vite)
app.use(cors({
    origin: "http://localhost:5173"
}));

// Autoriser la réception des données JSON
app.use(express.json());

// Activer les routes API
app.use("/api/poubelles", poubelleRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/emptying-records", emptyingRecordRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/zones", zoneRoutes);
app.use("/api/commands", commandRoutes);
app.use("/api/auth", authRoutes);

// Route de test
app.get("/", (req, res) => {
    res.send("Smart Waste Management - Backend fonctionne !");
});

// Démarrer le serveur après la connexion à MongoDB
// Démarrer le serveur après la connexion à MongoDB
const startServer = async () => {
    await connectDB();

    // Lancer une première simulation
    await simulateMeasurements();

    // Répéter la simulation toutes les 30 secondes
    setInterval(simulateMeasurements, 30000);

    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
};

// Lancer le serveur
startServer();
