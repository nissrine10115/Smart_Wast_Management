
function StatCard({ icon, color, title, value, description }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${color}`} aria-hidden="true">
        {icon}
      </div>

      <div className="stat-content">
        <p className="stat-title">{title}</p>

        <h2 className="stat-value">
          {value ?? 0}
        </h2>

        <small className="stat-description">
          {description}
        </small>
      </div>
    </article>
  );
}

export default StatCard;
