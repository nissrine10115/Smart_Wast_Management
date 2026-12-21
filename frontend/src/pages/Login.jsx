import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

function Login() {
  const { login, register } = useAuth(); // AJOUT : on récupère aussi register

  const [mode, setMode] = useState("login"); // AJOUT : "login" ou "register"
  const [fullName, setFullName] = useState(""); // AJOUT : nom complet (inscription)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        // AJOUT : créer le compte USER, puis se connecter automatiquement
        await register({ fullName, email, password });
      }
      await login({ email, password });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // AJOUT : basculer entre connexion et inscription
  const switchMode = () => {
    setMode(isRegister ? "login" : "register");
    setError("");
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-logo">♻</div>

        <h1>Smart Waste</h1>
        <p className="login-subtitle">Management System</p>

        <div className="login-divider"></div>

        <h2>{isRegister ? "Créer un compte" : "Bienvenue !"}</h2>
        <p className="login-description">
          {isRegister
            ? "Remplissez les informations pour vous inscrire."
            : "Connectez-vous à votre espace de gestion."}
        </p>

        {/* AJOUT : champ nom complet, visible seulement en inscription */}
        {isRegister && (
          <div className="login-field">
            <label htmlFor="fullName">Nom complet</label>
            <input
              id="fullName"
              type="text"
              placeholder="Entrez votre nom complet"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                setError("");
              }}
              required
            />
          </div>
        )}

        <div className="login-field">
          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            type="email"
            placeholder="Entrez votre email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            required
          />
        </div>

        <div className="login-field">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            placeholder={
              isRegister
                ? "Minimum 8 caractères"
                : "Entrez votre mot de passe"
            }
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
            required
          />
        </div>

        {error && <p className="login-error">{error}</p>}

        <button className="login-submit" type="submit" disabled={loading}>
          {loading
            ? "Veuillez patienter..."
            : isRegister
            ? "S'inscrire"
            : "Se connecter"}
          {!loading && <span> →</span>}
        </button>

        {/* AJOUT : lien pour changer de mode */}
        <p className="login-footer">
          {isRegister ? "Vous avez déjà un compte ? " : "Pas de compte ? "}
          <button
            type="button"
            onClick={switchMode}
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              textDecoration: "underline",
              cursor: "pointer",
              padding: 0,
              font: "inherit",
            }}
          >
            {isRegister ? "Se connecter" : "Créer un compte"}
          </button>
        </p>
      </form>
    </div>
  );
}

export default Login;