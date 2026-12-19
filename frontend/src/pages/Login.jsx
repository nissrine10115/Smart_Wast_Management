
import { useState } from "react";

function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanName = name.trim();

    if (!cleanName) {
      setError("Veuillez saisir votre nom.");
      return;
    }

    onLogin({
      name: cleanName,
      role,
    });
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

        <div className="login-field">
          <label htmlFor="username">Nom d'utilisateur</label>
          <input
            id="username"
            type="text"
            placeholder="Entrez votre nom"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            required
          />
        </div>

        <div className="login-field">
          <label htmlFor="role">Rôle</label>
          <select
            id="role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="ADMIN">Administrateur</option>
            <option value="USER">Utilisateur</option>
          </select>
        </div>

        {error && (
          <p className="login-error">{error}</p>
        )}

        <button className="login-submit" type="submit">
          Se connecter <span>→</span>
        </button>

        <p className="login-footer">
          Smart Waste Management © 2026
        </p>
      </form>
    </div>
  );
}

export default Login;
