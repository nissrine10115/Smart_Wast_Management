
import { useState } from "react";

function CommandesESP32({ ledState, onToggleLed, bins = [] }) {
  const [sending, setSending] = useState(false);

  const handleCommand = async (newState) => {
    try {
      setSending(true);
      await onToggleLed(newState);
    } catch (error) {
      console.error("Erreur commande LED :", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-container">

      <p>
        Contrôle manuel et automatique des LED connectées à l'ESP32.
      </p>

      <div
        style={{
          background: "#ffffff",
          padding: "25px",
          borderRadius: "12px",
          marginTop: "20px",
          maxWidth: "550px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >
        <h3>Équipement : ESP32_A</h3>

        <p>
          Nombre de poubelles : <strong>{bins.length}</strong>
        </p>

        <div style={{ margin: "25px 0" }}>
          <span
            style={{
              display: "inline-block",
              padding: "9px 16px",
              borderRadius: "20px",
              background: ledState ? "#dcfce7" : "#fee2e2",
              color: ledState ? "#166534" : "#991b1b",
              fontWeight: "bold",
            }}
          >
            {ledState ? "LED ALLUMÉE" : "LED ÉTEINTE"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >

          {/* Allumer la LED verte */}
          <button
            type="button"
            disabled={sending || ledState}
            onClick={() => handleCommand(true)}
            style={{
              padding: "12px 24px",
              border: "none",
              borderRadius: "8px",
              background: "#16a34a",
              color: "white",
              cursor: "pointer",
              opacity: sending || ledState ? 0.6 : 1,
            }}
          >
            Allumer (ON)
          </button>

          {/* Éteindre la LED verte */}
          <button
            type="button"
            disabled={sending || !ledState}
            onClick={() => handleCommand(false)}
            style={{
              padding: "12px 24px",
              border: "none",
              borderRadius: "8px",
              background: "#dc2626",
              color: "white",
              cursor: "pointer",
              opacity: sending || !ledState ? 0.6 : 1,
            }}
          >
            Éteindre (OFF)
          </button>

          {/* Retour au mode automatique */}
          <button
            type="button"
            disabled={sending}
            onClick={() => handleCommand("AUTO")}
            style={{
              padding: "12px 24px",
              border: "none",
              borderRadius: "8px",
              background: "#2563eb",
              color: "white",
              cursor: "pointer",
              opacity: sending ? 0.6 : 1,
            }}
          >
            Mode automatique (AUTO)
          </button>

        </div>

        <p style={{ marginTop: "20px", color: "#666", fontSize: "13px" }}>
          ON/OFF : contrôle manuel de la LED verte.
          AUTO : les trois LED retrouvent leur fonctionnement automatique
          selon le niveau de remplissage.
        </p>

        {sending && (
          <p style={{ color: "#2563eb", marginTop: "12px" }}>
            Envoi de la commande...
          </p>
        )}

      </div>
    </div>
  );
}

export default CommandesESP32;
