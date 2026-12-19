
import BinCard from "../components/BinCard";

function Poubelles({ bins, emptyBin }) {
  const total = bins.length;

  const critical = bins.filter(
    (bin) => bin.level >= 80
  ).length;

  const average = total > 0
    ? Math.round(
        bins.reduce((sum, bin) => sum + bin.level, 0) / total
      )
    : 0;

  return (
    <section className="section">

      <div className="bins-page-header">
        <div>
          <h2>Gestion des poubelles</h2>
          <p>
            Consultez les niveaux de remplissage et l'état
            de vos trois équipements.
          </p>
        </div>

        <span className="equipment-count">
          {total} équipements
        </span>
      </div>

      <div className="bins-summary">

        <div className="summary-box">
          <span>🗑️</span>
          <div>
            <p>Total des poubelles</p>
            <h3>{total}</h3>
          </div>
        </div>

        <div className="summary-box">
          <span>⚠️</span>
          <div>
            <p>État critique</p>
            <h3>{critical}</h3>
          </div>
        </div>

        <div className="summary-box">
          <span>📊</span>
          <div>
            <p>Remplissage moyen</p>
            <h3>{average}%</h3>
          </div>
        </div>

      </div>

      <div className="section-heading bins-title">
        <div>
          <h2>Nos trois poubelles</h2>
          <p>
            Suivi individuel du niveau de remplissage.
          </p>
        </div>
      </div>

      <div className="bins-grid">
        {bins.map((bin) => (
          <BinCard
            key={bin.id}
            bin={bin}
            onEmpty={emptyBin}
          />
        ))}
      </div>

    </section>
  );
}

export default Poubelles;
