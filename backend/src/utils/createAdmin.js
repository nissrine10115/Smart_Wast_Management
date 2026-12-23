
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        // Connexion à MongoDB
await mongoose.connect(process.env.MONGODB_URI);
        // Vérifier si un administrateur existe déjà
        const existingAdmin = await User.findOne({ role: "ADMIN" });

        if (existingAdmin) {
            console.log("Un administrateur existe déjà !");
            return;
        }

        // Informations du premier administrateur
        const passwordHash = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        const admin = new User({
            fullName: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL.toLowerCase(),
            passwordHash,
            role: "ADMIN"
        });

        await admin.save();

        console.log("Compte ADMIN créé avec succès !");

    } catch (error) {
        console.error("Erreur :", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
