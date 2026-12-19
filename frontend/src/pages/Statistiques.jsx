
function Statistiques({ bins, average, critical }) {
  const normal = bins.filter((bin) => bin.level < 50).length;
  const medium = bins.filter(
    (bin) => bin.level >= 50 && bin.level < 80
  ).length;

  return (
    <section className="section">
      <div className="bins-page-header">
        <div>
          <h2>Statistiques</h2>
          <p>Vue globale des performances du système.</p>
        </div>
        <span className="equipment-count">3 équipements suivis</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>📊</span>
          <h3>{average}%</h3>
          <p>Remplissage moyen</p>
        </div>

        <div className="stat-card">
          <span>🚨</span>
          <h3>{critical}</h3>
          <p>Poubelles critiques</p>
        </div>

        <div className="stat-card">
          <span>⚠️</span>
          <h3>{medium}</h3>
          <p>Poubelles à surveiller</p>
        </div>

        <div className="stat-card">
          <span>✅</span>
          <h3>{normal}</h3>
          <p>Poubelles normales</p>
        </div>
      </div>

      <div className="collection-panel">
        <h3>Remplissage par poubelle</h3>

        {bins.map((bin) => (
          <div className="stat-bin" key={bin.id}>
            <div className="stat-bin-info">
              <strong>{bin.name}</strong>
              <span>{bin.level}%</span>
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
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Statistiques;
