
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext"; // AJOUT : utilisation du contexte d'authentification

function Login() {
  const { login } = useAuth(); // AJOUT : récupération de la fonction login depuis AuthContext

  // MODIFICATION : remplacement de name par email
  const [email, setEmail] = useState("");

  // AJOUT : champ mot de passe
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  // AJOUT : gestion de l'état de chargement
  const [loading, setLoading] = useState(false);

  // MODIFICATION : fonction asynchrone pour communiquer avec le Backend
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      // AJOUT : appel de la fonction login depuis AuthContext
      // Elle envoie l'email et le mot de passe au Backend
      await login({ email, password });

    } catch (err) {
      // AJOUT : affichage du message d'erreur en cas d'échec
      setError(err.message);

    } finally {
      // AJOUT : arrêt du chargement après la réponse
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-logo">♻</div>

        <h1>Smart Waste</h1>
        <p className="login-subtitle">
          Management System
        </p>

        <div className="login-divider"></div>

        <h2>Bienvenue !</h2>
        <p className="login-description">
          Connectez-vous à votre espace de gestion.
        </p>

        {/* MODIFICATION : champ email à la place du nom d'utilisateur */}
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

        {/* AJOUT : champ mot de passe */}
        <div className="login-field">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            placeholder="Entrez votre mot de passe"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
            required
          />
        </div>

        {/* Conservation de l'affichage des erreurs */}
        {error && (
          <p className="login-error">{error}</p>
        )}

        {/* MODIFICATION : bouton avec gestion du chargement */}
        <button
          className="login-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Connexion..." : "Se connecter"}
          {!loading && <span> →</span>}
        </button>

        <p className="login-footer">
          Smart Waste Management © 2026
        </p>
      </form>
    </div>
  );
}

export default Login;
