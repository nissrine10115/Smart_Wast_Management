
function MeasurementHistory({ measurements }) {
  return (
    <section className="section measurement-section">
      <div className="section-heading">
        <h2>Historique des mesures</h2>
        <span>{measurements.length} mesures</span>
      </div>

      {measurements.length === 0 ? (
        <p className="empty-message">Aucune mesure disponible.</p>
      ) : (
        <div className="measurement-table-container">
          <table className="measurement-table">
            <thead>
              <tr>
                <th>Poubelle</th>
                <th>Remplissage</th>
                <th>Source</th>
                <th>Date et heure</th>
              </tr>
            </thead>

            <tbody>
              {measurements.map((measurement) => (
                <tr key={measurement.id}>
                  <td><strong>{measurement.binName}</strong></td>
                  <td>
                    <span className={`measurement-level ${
                      measurement.fillRate >= 80
                        ? "level-critical"
                        : measurement.fillRate >= 50
                        ? "level-medium"
                        : "level-normal"
                    }`}>
                      {measurement.fillRate}%
                    </span>
                  </td>
                  <td>{measurement.source}</td>
                  <td>{measurement.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default MeasurementHistory;
