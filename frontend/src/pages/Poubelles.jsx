
import { useState } from "react";
import BinCard from "../components/BinCard";

function Poubelles({
  bins,
  zones,
  user,
  emptyBin,
  onCreateBin,
  onUpdateBin,
  onDeleteBin,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingBin, setEditingBin] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "GENERAL",
    zoneId: "",
    threshold: 80,
    state: "ACTIVE",
  });

  const isAdmin = user?.role === "ADMIN";

  const total = bins.length;

  const critical = bins.filter(
    (bin) => bin.level >= 80
  ).length;

  const average =
    total > 0
      ? Math.round(
          bins.reduce((sum, bin) => sum + bin.level, 0) / total
        )
      : 0;

  // Ouvrir le formulaire d'ajout
  const handleAdd = () => {
    setEditingBin(null);

    setFormData({
      name: "",
      type: "GENERAL",
      zoneId: "",
      threshold: 80,
      state: "ACTIVE",
    });

    setShowForm(true);
  };

  // Ouvrir le formulaire de modification
  const handleEdit = (bin) => {
    setEditingBin(bin);

    setFormData({
      name: bin.name || "",
      type: bin.type || "GENERAL",
      zoneId:
        typeof bin.zoneId === "object"
          ? bin.zoneId?._id || ""
          : bin.zoneId || "",
      threshold: bin.threshold ?? 80,
      state: bin.state || "ACTIVE",
    });

    setShowForm(true);
  };

  // Modifier les valeurs du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "threshold"
          ? Number(value)
          : value,
    }));
  };

  // Envoyer le formulaire au Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.zoneId) {
      alert("Veuillez sélectionner une zone.");
      return;
    }

    try {
      if (editingBin) {
        await onUpdateBin(
          editingBin._id || editingBin.id,
          formData
        );
      } else {
        await onCreateBin(formData);
      }

      setShowForm(false);
      setEditingBin(null);
    } catch (err) {
      console.error("Erreur formulaire poubelle :", err);
    }
  };

  // Annuler le formulaire
  const handleCancel = () => {
    setShowForm(false);
    setEditingBin(null);
  };

  return (
    <section className="section">

      <div className="bins-page-header">
        <div>
          <h2>Gestion des poubelles</h2>
          <p>
            Consultez les niveaux de remplissage et l'état
            de vos équipements.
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
          <h2>Nos poubelles</h2>
          <p>
            Suivi individuel du niveau de remplissage.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleAdd}
            className="add-bin-btn"
          >
            + Ajouter une poubelle
          </button>
        )}
      </div>

      {/* Formulaire d'ajout ou de modification */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="bin-form"
        >
          <h3>
            {editingBin
              ? "Modifier une poubelle"
              : "Ajouter une poubelle"}
          </h3>

          <div className="form-group">
            <label>Nom de la poubelle</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Exemple : Poubelle A"
              required
            />
          </div>

          <div className="form-group">
            <label>Type de déchet</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="PLASTIC">Plastique</option>
              <option value="PAPER">Papier</option>
              <option value="ORGANIC">Organique</option>
              <option value="GENERAL">Général</option>
            </select>
          </div>

          <div className="form-group">
            <label>Zone</label>
            <select
              name="zoneId"
              value={formData.zoneId}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionner une zone</option>

              {zones.map((zone) => (
                <option
                  key={zone._id}
                  value={zone._id}
                >
                  {zone.name}
                </option>
              ))}
            </select>

            {zones.length === 0 && (
              <small>
                Aucune zone disponible. Ajoutez d'abord une zone.
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Seuil d'alerte (%)</label>
            <input
              type="number"
              name="threshold"
              min="1"
              max="100"
              value={formData.threshold}
              onChange={handleChange}
              required
            />
          </div>

          {editingBin && (
            <div className="form-group">
              <label>État</label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="OFFLINE">Hors ligne</option>
              </select>
            </div>
          )}

          <div className="form-actions">
            <button type="submit">
              {editingBin ? "Enregistrer les modifications" : "Ajouter"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Liste des poubelles */}
      <div className="bins-grid">
        {bins.map((bin) => (
          <div key={bin.id} className="bin-item">

            <BinCard
              bin={bin}
              onEmpty={emptyBin}
            />

            {isAdmin && (
              <div className="bin-admin-actions">
                <button
                  type="button"
                  onClick={() => handleEdit(bin)}
                >
                  Modifier
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onDeleteBin(bin._id || bin.id)
                  }
                >
                  Supprimer
                </button>
              </div>
            )}

          </div>
        ))}
      </div>

      {bins.length === 0 && (
        <p>Aucune poubelle disponible.</p>
      )}

    </section>
  );
}

export default Poubelles;
