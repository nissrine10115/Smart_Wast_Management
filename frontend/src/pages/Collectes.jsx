
import { useState } from "react";

function Collectes({ sortedBins, collections }) {
  const [selectedBin, setSelectedBin] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedBin) return;

    // Déclare la collecte et remet la poubelle à zéro
    window.dispatchEvent(
      new CustomEvent("declare-collection", {
        detail: { binId: selectedBin },
      })
    );
  };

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
              <option key={bin.id} value={bin.id}>
                {bin.name} - {bin.level}% remplie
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

        {sortedBins.map((bin, index) => (
          <div className="priority-item" key={bin.id}>
            <strong>{index + 1}. {bin.name}</strong>
            <span>{bin.level}%</span>
          </div>
        ))}
      </div>

      <div className="collection-panel">
        <h3>Historique des collectes</h3>

        {collections.length === 0 ? (
          <p className="empty-message">
            Aucune collecte enregistrée.
          </p>
        ) : (
          collections.map((collection) => (
            <div className="history-item" key={collection.id}>
              <div>
                <strong>{collection.binName}</strong>
                <p>{collection.zone}</p>
              </div>
              <span>{collection.date}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Collectes;
