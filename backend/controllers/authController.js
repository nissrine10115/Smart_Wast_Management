
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ================= REGISTER =================
const register = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // التحقق من المعلومات
        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires !"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Le mot de passe doit contenir au moins 8 caractères !"
            });
        }

        // Vérifier si l'email existe déjà
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Cet email est déjà utilisé !"
            });
        }

        // Chiffrer le mot de passe
        const passwordHash = await bcrypt.hash(password, 10);

        // Créer le nouvel utilisateur
        const user = new User({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            passwordHash
        });

        await user.save();

        res.status(201).json({
            message: "Compte créé avec succès !",
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de l'inscription",
            error: error.message
        });
    }
};


// ================= LOGIN =================
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Vérifier les informations
        if (!email || !password) {
            return res.status(400).json({
                message: "Email et mot de passe obligatoires !"
            });
        }

        // Rechercher l'utilisateur
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect !"
            });
        }

        // Comparer le mot de passe avec le hash
        const passwordIsValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordIsValid) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect !"
            });
        }
        // Vérifier la clé secrète JWT
if (!process.env.JWT_SECRET) {
    return res.status(500).json({
        message: "Configuration JWT manquante !"
    });
}

        // Créer le JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Connexion réussie !",
            token,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la connexion",
            error: error.message
        });
    }
};

module.exports = { register, login };
