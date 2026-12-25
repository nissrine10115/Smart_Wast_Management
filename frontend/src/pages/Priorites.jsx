
function Priorites({ bins = [], zones = [] }) {
  const getLevel = (bin) =>
    Math.min(
      100,
      Math.max(0, Number(bin.lastFillRate ?? bin.level) || 0)
    );

  const sortedBins = [...bins].sort(
    (a, b) => getLevel(b) - getLevel(a)
  );

  const getPriority = (level) => {
    if (level >= 80) {
      return {
        label: "Urgente",
        className: "priorite-urgente"
      };
    }

    if (level >= 50) {
      return {
        label: "Moyenne",
        className: "priorite-moyenne"
      };
    }

    return {
      label: "Faible",
      className: "priorite-faible"
    };
  };

  const getZoneName = (bin) => {
    const zone = bin.zone ?? bin.zoneId;

    if (zone && typeof zone === "object") {
      return zone.name || "Zone non renseignée";
    }

    if (zone) {
      const foundZone = zones.find(
        (z) => String(z._id || z.id) === String(zone)
      );

      return foundZone?.name || "Zone non renseignée";
    }

    return "Zone non renseignée";
  };

  return (
    <div className="page-container">

      <p>
        Classement automatique des poubelles selon leur taux de remplissage.
      </p>

      {sortedBins.length === 0 ? (
        <p>Aucune poubelle disponible.</p>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ordre</th>
                <th>Poubelle</th>
                <th>Zone</th>
                <th>Remplissage</th>
                <th>Priorité</th>
              </tr>
            </thead>

            <tbody>
              {sortedBins.map((bin, index) => {
                const level = getLevel(bin);
                const priority = getPriority(level);

                return (
                  <tr key={bin.id || bin._id || index}>
                    <td>#{index + 1}</td>

                    <td>
                      {bin.name || bin.binName || `Poubelle ${index + 1}`}
                    </td>

                    <td>{getZoneName(bin)}</td>

                    <td>
                      <strong>{level}%</strong>
                    </td>

                    <td>
                      <span className={priority.className}>
                        {priority.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Priorites;
