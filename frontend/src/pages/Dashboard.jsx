
import BinCard from "../components/BinCard";
import StatCard from "../components/StatCard";
import AlertCard from "../components/AlertCard";
import LedControl from "../components/LedControl";
import MeasurementHistory from "../components/MeasurementHistory";

function Dashboard({
  bins = [],
  critical,
  average,
  emptyBin,
  ledState,
  onToggleLed,
  measurements = [],
  user,
  onDeleteAllMeasurements,
}) {
  const alerts = bins.filter(
    (bin) => Number(bin.lastFillRate ?? bin.level ?? 0) >= 50
  );

  return (
    <div className="dashboard">
      <section className="welcome">
        <div>
          <h2>Bienvenue dans Smart Waste Management 👋</h2>
          <p>Voici l'état actuel de vos poubelles intelligentes.</p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total des poubelles"
          value={bins.length}
          icon="🗑️"
          description="Équipements enregistrés"
        />

        <StatCard
          title="Remplissage moyen"
          value={`${average}%`}
          icon="📊"
          description="Toutes les poubelles"
        />

        <StatCard
          title="Alertes critiques"
          value={critical}
          icon="🚨"
          description="Remplissage supérieur à 80%"
        />
      </section>

      <LedControl
        ledState={ledState}
        onToggle={onToggleLed}
      />

      <section className="section">
        <div className="section-heading">
          <h2>État des poubelles</h2>
          <span>{bins.length} équipements</span>
        </div>

        <div className="bins-grid">
          {bins.map((bin) => (
            <BinCard
              key={bin._id || bin.id}
              bin={bin}
              onEmpty={emptyBin}
            />
          ))}
        </div>

        {bins.length === 0 && (
          <p className="empty-message">
            Aucune poubelle disponible.
          </p>
        )}
      </section>

      {/* Historique des mesures */}
      <section className="section">
        <div className="section-heading">
          <h2>Historique des mesures</h2>

          {user?.role === "ADMIN" && (
            <button
              className="delete-history-btn"
              onClick={onDeleteAllMeasurements}
              disabled={measurements.length === 0}
            >
              🗑️ Supprimer l'historique
            </button>
          )}
        </div>

        <MeasurementHistory measurements={measurements} />
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>Alertes récentes</h2>
        </div>

        <div className="alert-list">
          {alerts.length > 0 ? (
            alerts.map((bin) => (
              <AlertCard
                key={bin._id || bin.id}
                bin={bin}
              />
            ))
          ) : (
            <p className="empty-message">
              Aucune alerte pour le moment.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
