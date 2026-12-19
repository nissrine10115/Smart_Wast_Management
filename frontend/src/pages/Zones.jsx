
function Zones({ bins }) {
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
          {bins.length} zones surveillées
        </span>
      </div>

      <div className="zone-cards">
        {bins.map((bin) => (
          <div className="zone-card" key={bin.id}>

            <div className="zone-card-header">
              <div className="zone-symbol">📍</div>
              <span className={`status ${
                bin.level >= 80
                  ? "critique"
                  : bin.level >= 50
                  ? "moyen"
                  : "normal"
              }`}>
                {getStatus(bin.level)}
              </span>
            </div>

            <h3>{bin.zone}</h3>
            <p className="zone-bin-name">{bin.name}</p>

            <div className="zone-progress-info">
              <span>Remplissage</span>
              <strong>{bin.level}%</strong>
            </div>

            <div className="progress">
              <div
                className={`progress-fill ${getColor(bin.level)}`}
                style={{ width: `${bin.level}%` }}
              />
            </div>

            <div className="zone-card-footer">
              <span>Source : {bin.source}</span>
              <span>Équipement {bin.id}</span>
            </div>

          </div>
        ))}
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
