
function Alertes({ bins = [] }) {
  const alerts = bins.filter((bin) => {
    const level = Number(bin.lastFillRate ?? bin.level ?? 0);
    return level >= 50;
  });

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
          {alerts.map((bin) => {
            const level = Math.min(
              100,
              Math.max(0, Number(bin.lastFillRate ?? bin.level) || 0)
            );

            const zone =
              typeof bin.zoneId === "object"
                ? bin.zoneId?.name || "Zone non renseignée"
                : bin.zone || bin.zoneId || "Zone non renseignée";

            const critical = level >= 80;

            return (
              <div className="alert-card" key={bin._id || bin.id}>
                <div className="alert-icon">
                  {critical ? "🚨" : "⚠️"}
                </div>

                <div className="alert-info">
                  <strong>
                    {bin.name} — {zone}
                  </strong>

                  <p>
                    {critical
                      ? "Niveau critique : collecte urgente nécessaire."
                      : "Niveau élevé : prévoir une collecte."}
                  </p>
                </div>

                <span className={critical ? "alert-critical" : "alert-medium"}>
                  {level}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Alertes;
