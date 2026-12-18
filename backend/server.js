
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

// Autoriser la réception des données JSON
app.use(express.json());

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

startServer();
