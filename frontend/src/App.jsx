
import { useState } from "react";
import "./App.css";

const initialBins = [
  {
    id: "A",
    name: "Poubelle A",
    zone: "Centre-ville",
    level: 85,
    type: "Physique",
    source: "Simulée",
  },
  {
    id: "B",
    name: "Poubelle B",
    zone: "Quartier administratif",
    level: 62,
    type: "Virtuelle",
    source: "Simulée",
  },
  {
    id: "C",
    name: "Poubelle C",
    zone: "Université",
    level: 35,
    type: "Virtuelle",
    source: "Simulée",
  },
];

function getStatus(level) {
  if (level >= 80) return "Critique";
  if (level >= 50) return "Moyen";
  return "Normal";
}

function App() {
  const [bins, setBins] = useState(initialBins);
  const [activePage, setActivePage] = useState("Dashboard");

  const critical = bins.filter((bin) => bin.level >= 80).length;

  const average = Math.round(
    bins.reduce((sum, bin) => sum + bin.level, 0) / bins.length
  );

  const emptyBin = (id) => {
    setBins((previous) =>
      previous.map((bin) =>
        bin.id === id ? { ...bin, level: 0 } : bin
      )
    );
  };

  const sortedBins = [...bins].sort((a, b) => b.level - a.level);

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Poubelles", icon: "▤" },
    { name: "Zones", icon: "⌖" },
    { name: "Collectes", icon: "♻" },
    { name: "Alertes", icon: "⚠" },
    { name: "Statistiques", icon: "▥" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">♻</span>
          <div>
            <h2>Smart Waste</h2>
            <p>Management System</p>
          </div>
        </div>

        <p className="menu-label">MENU PRINCIPAL</p>

        {menuItems.map((item) => (
          <button
            key={item.name}
            className={`menu-item ${
              activePage === item.name ? "active" : ""
            }`}
            onClick={() => setActivePage(item.name)}
          >
            <span>{item.icon}</span>
            {item.name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>Administrateur</strong>
              <small>Admin</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              Gestion des déchets / {activePage}
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="top-actions">
            <span className="online">
              <i></i> Interface de démonstration
            </span>
            <div className="avatar">A</div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <div>
                <h2>Bonjour, Administrateur 👋</h2>
                <p>
                  Bienvenue dans votre système intelligent de gestion
                  des déchets.
                </p>
              </div>
              <div className="welcome-icon">🌱</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon green">▤</div>
                <p>Total des poubelles</p>
                <h2>{bins.length}</h2>
                <small>1 physique et 2 virtuelles</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">⚠</div>
                <p>Alertes critiques</p>
                <h2>{critical}</h2>
                <small>Seuil supérieur ou égal à 80 %</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">◷</div>
                <p>Remplissage moyen</p>
                <h2>{average}%</h2>
                <small>Sur les 3 poubelles</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">♻</div>
                <p>Collectes effectuées</p>
                <h2>0</h2>
                <small>À enregistrer</small>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <h2>État des poubelles</h2>
                  <p>
                    Surveillance des 3 poubelles du système
                  </p>
                </div>
              </div>

              <div className="bins-grid">
                {bins.map((bin) => {
                  const status = getStatus(bin.level);

                  return (
                    <article className="bin-card" key={bin.id}>
                      <div className="bin-header">
                        <div className="bin-icon">🗑️</div>

                        <span
                          className={`status ${status.toLowerCase()}`}
                        >
                          {status}
                        </span>
                      </div>

                      <h3>{bin.name}</h3>
                      <p className="zone">{bin.zone}</p>

                      <div className="bin-type">
                        <span className="type-label">
                          {bin.type}
                        </span>
                        {bin.id === "A" && (
                          <span className="device-label">
                            ESP32 + HC-SR04
                          </span>
                        )}
                      </div>

                      <div className="level-info">
                        <span>Niveau de remplissage</span>
                        <strong>{bin.level}%</strong>
                      </div>

                      <div className="progress">
                        <div
                          className={`progress-fill ${
                            bin.level >= 80
                              ? "red"
                              : bin.level >= 50
                              ? "yellow"
                              : "green-fill"
                          }`}
                          style={{ width: `${bin.level}%` }}
                        ></div>
                      </div>

                      <div className="bin-footer">
                        <span>Source : {bin.source}</span>
                        <button onClick={() => emptyBin(bin.id)}>
                          Vider
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activePage === "Poubelles" && (
          <section className="section">
            <div className="section-heading">
              <div>
                <h2>Les trois poubelles</h2>
                <p>Informations sur les équipements A, B et C.</p>
              </div>
            </div>

            <div className="bins-grid">
              {bins.map((bin) => (
                <article className="bin-card" key={bin.id}>
                  <h3>{bin.name}</h3>
                  <p className="zone">{bin.zone}</p>
                  <p>Type : {bin.type}</p>
                  <p>Source : {bin.source}</p>
                  <p>Remplissage : {bin.level}%</p>
                  <button
                    className="action-button"
                    onClick={() => emptyBin(bin.id)}
                  >
                    Enregistrer un vidage
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {activePage === "Collectes" && (
          <section className="section">
            <h2>Priorité de collecte</h2>
            <p className="page-description">
              Classement automatique selon le taux de remplissage décroissant.
            </p>

            <div className="priority-list">
              {sortedBins.map((bin, index) => (
                <div className="priority-item" key={bin.id}>
                  <strong>{index + 1}</strong>
                  <div>
                    <h3>{bin.name}</h3>
                    <p>{bin.zone}</p>
                  </div>
                  <span>{bin.level}%</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === "Alertes" && (
          <section className="section">
            <h2>Alertes de remplissage</h2>
            <p className="page-description">
              Les poubelles ayant atteint le seuil de 80 %.
            </p>

            {bins.filter((bin) => bin.level >= 80).length === 0 ? (
              <p className="empty-message">Aucune alerte active.</p>
            ) : (
              bins
                .filter((bin) => bin.level >= 80)
                .map((bin) => (
                  <div className="alert-item" key={bin.id}>
                    ⚠️ {bin.name} : niveau critique ({bin.level}%)
                  </div>
                ))
            )}
          </section>
        )}

        {activePage === "Zones" && (
          <section className="section">
            <h2>Gestion des zones</h2>
            <div className="zone-list">
              {bins.map((bin) => (
                <div className="zone-item" key={bin.id}>
                  <strong>{bin.zone}</strong>
                  <span>{bin.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === "Statistiques" && (
          <section className="section">
            <h2>Statistiques générales</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <p>Total des poubelles</p>
                <h2>3</h2>
              </div>
              <div className="stat-card">
                <p>Remplissage moyen</p>
                <h2>{average}%</h2>
              </div>
              <div className="stat-card">
                <p>Alertes critiques</p>
                <h2>{critical}</h2>
              </div>
            </div>
          </section>
        )}

        <footer>
          Smart Waste Management © 2026 — Projet IoT
        </footer>
      </main>
    </div>
  );
}

export default App;
