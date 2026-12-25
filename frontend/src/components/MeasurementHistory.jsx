
function MeasurementHistory({ measurements = [] }) {
  return (
    <div className="measurement-section">
      <div className="section-heading">
        <span>{measurements.length} mesures</span>
      </div>

      {measurements.length === 0 ? (
        <p className="empty-message">
          Aucune mesure disponible.
        </p>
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
                <tr key={measurement._id || measurement.id}>
                  <td>
                    <strong>{measurement.binName}</strong>
                  </td>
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
    </div>
  );
}

export default MeasurementHistory;
