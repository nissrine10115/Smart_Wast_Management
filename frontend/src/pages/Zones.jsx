
function Zones({ bins = [] }) {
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

  // Regrouper les poubelles par zone
  const zones = bins.reduce((result, bin) => {
    const zoneName =
      typeof bin.zoneId === "object"
        ? bin.zoneId?.name || "Zone non renseignée"
        : bin.zone || bin.zoneId || "Zone non renseignée";

    if (!result[zoneName]) {
      result[zoneName] = [];
    }

    result[zoneName].push(bin);
    return result;
  }, {});

  const zoneList = Object.entries(zones);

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
          {zoneList.length} zones surveillées
        </span>
      </div>

      <div className="zone-cards">
        {zoneList.map(([zoneName, zoneBins]) => {
          const average = Math.round(
            zoneBins.reduce(
              (sum, bin) =>
                sum + Number(bin.lastFillRate ?? bin.level ?? 0),
              0
            ) / zoneBins.length
          );

          return (
            <div className="zone-card" key={zoneName}>
              <div className="zone-card-header">
                <div className="zone-symbol">📍</div>

                <span className={`status ${getStatus(average).toLowerCase()}`}>
                  {getStatus(average)}
                </span>
              </div>

              <h3>{zoneName}</h3>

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

      {bins.length === 0 && (
        <div className="empty-message">
          Aucune zone disponible.
        </div>
      )}
    </section>
  );
}

export default Zones;
