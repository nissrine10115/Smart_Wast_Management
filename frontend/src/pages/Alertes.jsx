
function Alertes({ bins }) {
  const alerts = bins.filter((bin) => bin.level >= 50);

  return (
    <section className="section">
      <div className="bins-page-header">
        <div>
          <h2>Centre des alertes</h2>
          <p>Surveillance des niveaux de remplissage.</p>
        </div>
        <span className="equipment-count">
          {alerts.length} alerte(s) détectée(s)
        </span>
      </div>

      {alerts.length === 0 ? (
        <div className="empty-message">
          <h3>Aucune alerte</h3>
          <p>Toutes les poubelles fonctionnent normalement.</p>
        </div>
      ) : (
        <div className="alert-list">
          {alerts.map((bin) => (
            <div className="alert-card" key={bin.id}>
              <div className="alert-icon">
                {bin.level >= 80 ? "🚨" : "⚠️"}
              </div>
              <div className="alert-info">
                <strong>{bin.name} — {bin.zone}</strong>
                <p>
                  {bin.level >= 80
                    ? "Niveau critique : collecte urgente nécessaire."
                    : "Niveau élevé : prévoir une collecte."}
                </p>
              </div>
              <span className={bin.level >= 80 ? "alert-critical" : "alert-medium"}>
                {bin.level}%
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Alertes;
