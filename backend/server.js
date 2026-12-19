
/*========
Le fichier server.js est le point d'entrée du backend du système
de gestion des déchets intelligents.
Il configure et démarre le serveur Express, établit la connexion
à MongoDB et intègre les routes API.
========*/

// Charger les variables d'environnement depuis .env
require("dotenv").config();

// Importer le client MQTT
const mqttClient = require("./mqtt/mqttClient");

// Importer Express
const express = require("express");

// Importer CORS
const cors = require("cors");

// Importer la connexion à MongoDB
const connectDB = require("./config/db");

// Importer les routes
const poubelleRoutes = require("./routes/poubelleRoutes");
const alertRoutes = require("./routes/alertRoutes");
const commandRoutes = require("./routes/commandRoutes");
const measurementRoutes = require("./routes/measurementRoutes");
const emptyingRecordRoutes = require("./routes/emptyRecordRoutes");
const zoneRoutes = require("./routes/zoneRoutes");
const authRoutes = require("./routes/authRoutes");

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
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
};

// Lancer le serveur
startServer();
