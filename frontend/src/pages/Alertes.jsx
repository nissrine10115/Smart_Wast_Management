
function Alertes({ alerts = [], onCloseAlert, user }) {
  const activeAlerts = alerts.filter(
    (alert) => alert.status === "ACTIVE"
  );

  return (
    <section className="section">

      <div className="bins-page-header">
        <div>
          <p>Surveillance des niveaux de remplissage.</p>
        </div>

        <span className="equipment-count">
          {activeAlerts.length} alerte(s) active(s)
        </span>
      </div>

      {activeAlerts.length === 0 ? (
        <div className="empty-message">
          <h3>Aucune alerte</h3>
          <p>Aucune alerte n'est actuellement active.</p>
        </div>
      ) : (
        <div className="alert-list">
          {activeAlerts.map((alert) => {

            const bin = alert.poubelleId || {};

            const level = Math.min(
              100,
              Math.max(0, Number(alert.fillLevel) || 0)
            );

            const zone =
              typeof bin.zoneId === "object"
                ? bin.zoneId?.name || "Zone non renseignée"
                : bin.zoneId || "Zone non renseignée";

            const critical = level >= 80;

            return (
              <div className="alert-card" key={alert._id}>
                <div className="alert-icon">
                  {critical ? "🚨" : "⚠️"}
                </div>

                <div className="alert-info">
                  <strong>
                    {bin.name || "Poubelle inconnue"} — {zone}
                  </strong>

                  <p>
                    {alert.type === "THRESHOLD_REACHED"
                      ? critical
                        ? "Niveau critique : collecte urgente nécessaire."
                        : "Seuil de remplissage atteint."
                      : "Appareil hors ligne."}
                  </p>

                  <small>
                    {alert.createdAt
                      ? new Date(alert.createdAt).toLocaleString("fr-FR")
                      : ""}
                  </small>
                </div>

                {alert.type === "THRESHOLD_REACHED" && (
                  <span className={critical ? "alert-critical" : "alert-medium"}>
                    {level}%
                  </span>
                )}

                {user?.role === "ADMIN" && (
                  <button onClick={() => onCloseAlert(alert._id)}>
                    Fermer
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Alertes;
