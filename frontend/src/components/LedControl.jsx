
import React from "react";

function LedControl({ ledState, onToggle }) {
  return (
    <section className="led-control">
      <div className="led-control-header">
        <div>
          <h2>Contrôle de la LED</h2>
          <p>Commande à distance – Poubelle A</p>
        </div>

        <span className={`led-status ${ledState ? "led-on" : "led-off"}`}>
          {ledState ? "ALLUMÉE" : "ÉTEINTE"}
        </span>
      </div>

      <div className="led-control-body">
        <div className={`led-circle ${ledState ? "glowing" : ""}`}>
          💡
        </div>

        <div className="led-buttons">
          <button
            className="led-button led-button-on"
            onClick={() => onToggle(true)}
            disabled={ledState}
          >
            <span>☀️</span> Allumer
          </button>

          <button
            className="led-button led-button-off"
            onClick={() => onToggle(false)}
            disabled={!ledState}
          >
            <span>⏻</span> Éteindre
          </button>
        </div>
      </div>

      <p className="led-note">
        Mode simulation : la commande sera envoyée à l'ESP32 après
        l'intégration MQTT.
      </p>
    </section>
  );
}

export default LedControl;
