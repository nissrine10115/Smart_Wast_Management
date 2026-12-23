
import { useState } from "react";

function Collectes({
  sortedBins = [],
  collections = [],
  onDeclareCollection
}) {
  const [selectedBin, setSelectedBin] = useState("");

  // Déclarer une collecte
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedBin) return;

    try {
      await onDeclareCollection(selectedBin);

      // Réinitialiser la sélection après le succès
      setSelectedBin("");

    } catch (error) {
      console.error("Erreur lors de la déclaration :", error);
    }
  };

  // Récupérer le niveau de remplissage
  const getLevel = (bin) =>
    Math.min(
      100,
      Math.max(0, Number(bin.lastFillRate ?? bin.level) || 0)
    );

  return (
    <div className="section">

      <div className="section-heading">
        <h2>Gestion des collectes</h2>
        <span>{collections.length} collectes effectuées</span>
      </div>

      {/* Formulaire de collecte */}
      <div className="collection-form">
        <h3>Déclarer une collecte</h3>
        <p>Sélectionnez la poubelle qui vient d'être vidée.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="bin-select">
            Choisir une poubelle
          </label>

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

      {/* Priorité des collectes */}
      <div className="collection-panel">
        <h3>Priorité des collectes</h3>

        {sortedBins.length === 0 ? (
          <p className="empty-message">
            Aucune poubelle disponible.
          </p>
        ) : (
          sortedBins.map((bin, index) => (
            <div
              className="priority-item"
              key={bin._id || bin.id}
            >
              <strong>
                {index + 1}. {bin.name}
              </strong>
              <span>{getLevel(bin)}%</span>
            </div>
          ))
        )}
      </div>

      {/* Historique des collectes */}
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
                <strong>
                  {collection.poubelleId?.name || "Poubelle inconnue"}
                </strong>

                <p>
                  {collection.poubelleId?.zoneId?.name ||
                    "Zone non renseignée"}
                </p>
              </div>

              <span>
                {collection.emptiedAt
                  ? new Date(collection.emptiedAt).toLocaleString("fr-FR")
                  : ""}
              </span>
            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default Collectes;
