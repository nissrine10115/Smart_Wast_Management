
import { useState } from "react";

function Collectes({ sortedBins = [], collections = [] }) {
  const [selectedBin, setSelectedBin] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedBin) return;

    alert(
      "La déclaration de collecte sera activée lorsque l'API Backend correspondante sera disponible."
    );
  };

  const getLevel = (bin) =>
    Math.min(
      100,
      Math.max(0, Number(bin.lastFillRate ?? bin.level) || 0)
    );

  const getZone = (bin) =>
    typeof bin.zoneId === "object"
      ? bin.zoneId?.name || "Zone non renseignée"
      : bin.zone || bin.zoneId || "Zone non renseignée";

  return (
    <div className="section">
      <div className="section-heading">
        <h2>Gestion des collectes</h2>
        <span>{collections.length} collectes effectuées</span>
      </div>

      <div className="collection-form">
        <h3>Déclarer une collecte</h3>
        <p>Sélectionnez la poubelle qui vient d'être vidée.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="bin-select">Choisir une poubelle</label>

          <select
            id="bin-select"
            value={selectedBin}
            onChange={(e) => setSelectedBin(e.target.value)}
            required
          >
            <option value="">-- Sélectionner --</option>

            {sortedBins.map((bin) => (
              <option
                key={bin._id || bin.id}
                value={bin._id || bin.id}
              >
                {bin.name} - {getLevel(bin)}% remplie
              </option>
            ))}
          </select>

          <button type="submit" disabled={!selectedBin}>
            Confirmer la collecte
          </button>
        </form>
      </div>

      <div className="collection-panel">
        <h3>Priorité des collectes</h3>

        {sortedBins.length === 0 ? (
          <p className="empty-message">Aucune poubelle disponible.</p>
        ) : (
          sortedBins.map((bin, index) => (
            <div className="priority-item" key={bin._id || bin.id}>
              <strong>{index + 1}. {bin.name}</strong>
              <span>{getLevel(bin)}%</span>
            </div>
          ))
        )}
      </div>

      <div className="collection-panel">
        <h3>Historique des collectes</h3>

        {collections.length === 0 ? (
          <p className="empty-message">
            Aucune collecte enregistrée.
          </p>
        ) : (
          collections.map((collection) => (
            <div
              className="history-item"
              key={collection._id || collection.id}
            >
              <div>
                <strong>{collection.binName}</strong>
                <p>{collection.zone || "Zone non renseignée"}</p>
              </div>

              <span>
                {collection.date || collection.createdAt || ""}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Collectes;
