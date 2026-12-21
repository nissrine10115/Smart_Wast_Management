function Zones({ bins = [], zones = [] }) {
  const getStatus = (level) => {
    if (level >= 80) return "Critique";
    if (level >= 50) return "Moyen";
    return "Normal";
  };

  const getColor = (level) => {
    if (level >= 80) return "red";
    if (level >= 50) return "yellow";
    return "green-fill";
  };

  // Récupérer l'identifiant de la zone d'une poubelle
  const getZoneId = (bin) =>
    typeof bin.zoneId === "object" ? bin.zoneId?._id : bin.zoneId;

  return (
    <section className="section">
      <div className="bins-page-header">
        <div>
          <h2>Gestion des zones</h2>
          <p>
            Surveillance des zones et de leurs équipements.
          </p>
        </div>

        <span className="equipment-count">
          {zones.length} zones surveillées
        </span>
      </div>

      <div className="zone-cards">
        {zones.map((zone) => {
          // Poubelles qui appartiennent à cette zone
          const zoneBins = bins.filter(
            (bin) => getZoneId(bin) === zone._id
          );

          const average = zoneBins.length
            ? Math.round(
                zoneBins.reduce(
                  (sum, bin) =>
                    sum + Number(bin.lastFillRate ?? bin.level ?? 0),
                  0
                ) / zoneBins.length
              )
            : 0;

          return (
            <div className="zone-card" key={zone._id}>
              <div className="zone-card-header">
                <div className="zone-symbol">📍</div>

                <span className={`status ${getStatus(average).toLowerCase()}`}>
                  {getStatus(average)}
                </span>
              </div>

              <h3>{zone.name}</h3>

              {zone.description && (
                <p className="zone-bin-name">{zone.description}</p>
              )}

              <p className="zone-bin-name">
                {zoneBins.length} équipement(s)
              </p>

              <div className="zone-progress-info">
                <span>Remplissage moyen</span>
                <strong>{average}%</strong>
              </div>

              <div className="progress">
                <div
                  className={`progress-fill ${getColor(average)}`}
                  style={{ width: `${average}%` }}
                />
              </div>

              <div className="zone-card-footer">
                <span>
                  {zoneBins.map((bin) => bin.name).join(", ")}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {zones.length === 0 && (
        <div className="empty-message">
          Aucune zone disponible.
        </div>
      )}
    </section>
  );
}

export default Zones;