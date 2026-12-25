
function Statistiques({ bins = [], average = 0, critical = 0 }) {
  const getLevel = (bin) =>
    Math.min(
      100,
      Math.max(0, Number(bin.lastFillRate ?? bin.level) || 0)
    );

  const normal = bins.filter(
    (bin) => getLevel(bin) < 50
  ).length;

  const medium = bins.filter((bin) => {
    const level = getLevel(bin);
    return level >= 50 && level < 80;
  }).length;

  return (
    <section className="section">

      <div className="bins-page-header">
        <div>
          <p>Vue globale des performances du système.</p>
        </div>

        <span className="equipment-count">
          {bins.length} équipements suivis
        </span>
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

        {bins.length === 0 ? (
          <p className="empty-message">
            Aucune poubelle disponible.
          </p>
        ) : (
          bins.map((bin) => {
            const level = getLevel(bin);

            const color =
              level >= 80
                ? "red"
                : level >= 50
                ? "yellow"
                : "green-fill";

            return (
              <div
                className="stat-bin"
                key={bin._id || bin.id}
              >
                <div className="stat-bin-info">
                  <strong>{bin.name}</strong>
                  <span>{level}%</span>
                </div>

                <div className="progress">
                  <div
                    className={`progress-fill ${color}`}
                    style={{ width: `${level}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

    </section>
  );
}

export default Statistiques;
