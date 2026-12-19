

function AlertCard({ bin }) {
  const level = Math.min(100, Math.max(0, Number(bin.level) || 0));

  const isCritical = level >= 80;

  return (
    <article className={`alert-item ${isCritical ? "critical-alert" : "medium-alert"}`}>
      <div className="alert-item-icon">
        {isCritical ? "🚨" : "⚠️"}
      </div>

      <div className="alert-item-content">
        <strong>{bin.name}</strong>

        <p>
          {isCritical
            ? "Niveau critique : collecte urgente nécessaire."
            : "Niveau élevé : collecte à prévoir."}
        </p>
      </div>

      <span className="alert-item-level">
        {level}%
      </span>
    </article>
  );
}

export default AlertCard;
