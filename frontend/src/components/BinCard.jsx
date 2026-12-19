
function BinCard({ bin, onEmpty }) {
  const level = Math.min(100, Math.max(0, Number(bin.level) || 0));

  const status =
    level >= 80 ? "Critique" :
    level >= 50 ? "Moyen" :
    "Normal";

  const color =
    level >= 80 ? "red" :
    level >= 50 ? "yellow" :
    "green-fill";

  const handleEmpty = () => {
    if (level > 0 && onEmpty) {
      onEmpty(bin.id);
    }
  };

  return (
    <article className="bin-card">
      <div className="bin-header">
        <div className="bin-icon">🗑️</div>

        <span className={`status ${status.toLowerCase()}`}>
          {status}
        </span>
      </div>

      <h3>{bin.name}</h3>
      <p className="zone">{bin.zone}</p>

      <div className="bin-type">
        <span className="type-label">{bin.type}</span>

        {bin.id === "A" && (
          <span className="device-label">
            ESP32 + HC-SR04
          </span>
        )}
      </div>

      <div className="level-info">
        <span>Niveau de remplissage</span>
        <strong>{level}%</strong>
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-valuenow={level}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label={`Remplissage de ${bin.name}`}
      >
        <div
          className={`progress-fill ${color}`}
          style={{ width: `${level}%` }}
        />
      </div>

      <div className="bin-footer">
        <span>Source : {bin.source}</span>

        <button
          type="button"
          onClick={handleEmpty}
          disabled={level === 0}
        >
          {level === 0 ? "Déjà vide" : "Vider"}
        </button>
      </div>
    </article>
  );
}

export default BinCard;
