import { useState, useEffect } from "react";
import "./App.css";

// 1. Composants principaux
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

// 2. Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Poubelles from "./pages/Poubelles";
import Zones from "./pages/Zones";
import Collectes from "./pages/Collectes";
import Alertes from "./pages/Alertes";
import Statistiques from "./pages/Statistiques";
import Priorites from "./pages/Priorites";
import CommandesESP32 from "./pages/CommandesESP32";

// 3. Contexte d'authentification
import { useAuth } from "./contexts/AuthContext";

// 4. Services Backend
import {
  getPoubelles,
  emptyPoubelle
} from "./services/poubelleService";

import { getMeasurements } from "./services/measurementService";
import { getZones } from "./services/zoneService";
import { sendCommand } from "./services/commandService";
import { getAlerts, closeAlert } from "./services/alertService";
import { getCollections } from "./services/collectionService";

function App() {
  const { user, logout } = useAuth();

  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");

  // Données
  const [bins, setBins] = useState([]);
  const [collections, setCollections] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [zones, setZones] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // États de l'application
  const [ledState, setLedState] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // 1. CHARGEMENT DES DONNÉES
  // =========================================

  useEffect(() => {
    if (!user) {
      setBins([]);
      setAlerts([]);
      setMeasurements([]);
      setZones([]);
      setCollections([]);
      setLoading(false);
      setError("");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token || token === "undefined" || token === "null") {
      setError("Token manquant. Veuillez vous reconnecter.");
      setLoading(false);
      return;
    }

    let cancelled = false;

const loadData = async () => {
  try {
    setLoading(true);
    setError("");

    // Récupérer les poubelles
    const data = await getPoubelles();

    if (!Array.isArray(data)) {
      throw new Error("Le format des données reçues est incorrect.");
    }

    const formattedBins = data.map((bin) => ({
      ...bin,
      id: bin._id,
      level: Number(bin.lastFillRate) || 0,
      zone:
        typeof bin.zoneId === "object"
          ? bin.zoneId?.name || "Zone non renseignée"
          : bin.zoneId || "Zone non renseignée",
      source: "Backend",
    }));

    if (!cancelled) setBins(formattedBins);

    // Récupérer les alertes
    try {
      const alertsData = await getAlerts();
      if (!cancelled) {
        setAlerts(
          Array.isArray(alertsData)
            ? alertsData
            : alertsData?.data || alertsData?.alerts || []
        );
      }
    } catch (err) {
      console.error("Erreur alertes :", err);
    }

    // Récupérer les mesures
    try {
      const measurementsData = await getMeasurements();
      if (!cancelled) {
        setMeasurements(
          Array.isArray(measurementsData)
            ? measurementsData
            : measurementsData?.data || measurementsData?.measurements || []
        );
      }
    } catch (err) {
      console.error("Erreur mesures :", err);
    }

    // Récupérer les zones
    try {
      const zonesData = await getZones();
      if (!cancelled) {
        setZones(
          Array.isArray(zonesData)
            ? zonesData
            : zonesData?.data || zonesData?.zones || []
        );
      }
    } catch (err) {
      console.error("Erreur zones :", err);
    }

    // Récupérer l'historique des collectes
    try {
      const collectionsData = await getCollections();
      if (!cancelled) {
        setCollections(
          Array.isArray(collectionsData)
            ? collectionsData
            : collectionsData?.data || collectionsData?.records || []
        );
      }
    } catch (err) {
      console.error("Erreur collectes :", err);
    }

  } catch (err) {
    console.error("Erreur de récupération des poubelles :", err);

    if (!cancelled) {
      setError(err.message || "Impossible de charger les poubelles.");
    }
  } finally {
    if (!cancelled) {
      setLoading(false);
    }
  }
};

    loadData();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // =========================================
  // 2. COMMANDES LED ESP32
  // =========================================

  const handleToggleLed = async (newState) => {
    try {
      await sendCommand(
        "ESP32_A",
        newState ? "LED_ON" : "LED_OFF"
      );

      setLedState(newState);

      return true;
    } catch (err) {
      console.error("Erreur commande LED :", err);

      alert(
        err.message || "Impossible d'envoyer la commande LED."
      );

      throw err;
    }
  };

  // =========================================
  // 3. FERMETURE DES ALERTES
  // =========================================

  const handleCloseAlert = async (id) => {
    try {
      await closeAlert(id);

      setAlerts((previousAlerts) =>
        previousAlerts.map((item) =>
          item._id === id
            ? { ...item, status: "CLOSED" }
            : item
        )
      );
    } catch (err) {
      console.error("Erreur fermeture alerte :", err);

      alert(
        err.message || "Impossible de fermer cette alerte."
      );
    }
  };

  // =========================================
  // 4. VIDANGE DES POUBELLES
  // =========================================

// Envoyer une demande de vidange au Backend

 const emptyBin = async (binId) => {
  try {
    if (!binId) {
      throw new Error("Identifiant de la poubelle manquant.");
    }

    // Envoyer la demande de vidange au Backend
    await emptyPoubelle(binId);

    // Récupérer les poubelles actualisées depuis MongoDB
    const data = await getPoubelles();

    const formattedBins = data.map((bin) => ({
      ...bin,
      id: bin._id,
      level: Number(bin.lastFillRate) || 0,
      zone:
        typeof bin.zoneId === "object"
          ? bin.zoneId?.name || "Zone non renseignée"
          : bin.zoneId || "Zone non renseignée",
      source: "Backend",
    }));
// Actualiser l'affichage des poubelles
setBins(formattedBins);

// Actualiser l'historique des collectes
const collectionsData = await getCollections();

setCollections(
  Array.isArray(collectionsData)
    ? collectionsData
    : collectionsData?.data || collectionsData?.records || []
);

alert("La collecte a été enregistrée avec succès !");

} catch (err) {
  console.error("Erreur lors de la vidange :", err);

  alert(
    err.message || "Impossible d'enregistrer la collecte."
  );
}
};
  // ==================================================
  // 5. GESTION DE LA DÉCONNEXION
  // ==================================================

  const handleLogout = () => {
    logout();

    setActivePage("Dashboard");
    setLedState(false);
    setBins([]);
    setAlerts([]);
    setMeasurements([]);
    setZones([]);
    setCollections([]); 
    setError("");
  };

  // =========================================
  // 6. CALCUL DES STATISTIQUES
  // =========================================

  const average = bins.length
    ? Math.round(
        bins.reduce((sum, bin) => sum + bin.level, 0) /
          bins.length
      )
    : 0;

  const critical = bins.filter(
    (bin) => bin.level >= 80
  ).length;

  // Classement des poubelles
  const sortedBins = [...bins].sort(
    (a, b) => b.level - a.level
  );

  // =========================================
  // 7. ORGANISATION DES PAGES
  // =========================================

  const pages = {
    Dashboard: (
      <Dashboard
        bins={bins}
        critical={critical}
        average={average}
        emptyBin={emptyBin}
        ledState={ledState}
        onToggleLed={handleToggleLed}
        measurements={measurements}
      />
    ),

    Poubelles: (
      <Poubelles
        bins={bins}
        emptyBin={emptyBin}
      />
    ),

    Zones: (
      <Zones
        bins={bins}
        zones={zones}
      />
    ),
// Page des collectes
Collectes: (
  <Collectes
    sortedBins={sortedBins}
    collections={collections}
    onDeclareCollection={emptyBin} // MODIFICATION : connecter la déclaration au Backend
  />
),

    Alertes: (
      <Alertes
        alerts={alerts}
        onCloseAlert={handleCloseAlert}
        user={user}
      />
    ),

    Statistiques: (
      <Statistiques
        bins={bins}
        average={average}
        critical={critical}
      />
    ),

    // PAGE PRIORITÉS
    "Priorités": (
      <Priorites bins={bins} zones={zones} />
    ),

    // PAGE COMMANDES ESP32
    "Commandes ESP32": (
      <CommandesESP32
        ledState={ledState}
        onToggleLed={handleToggleLed}
        bins={bins}
      />
    ),
  };


  // =========================================
  // 8. AFFICHAGE DE L'APPLICATION
  // =========================================

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        onLogout={handleLogout}
      />

      <main className="main">

        <Navbar
          activePage={activePage}
          user={user}
        />

        <div className="page-content">

          {loading && (
            <p>Chargement des données...</p>
          )}

          {error && (
            <p style={{ color: "red", padding: "15px" }}>
              Erreur : {error}
            </p>
          )}

          {!loading && !error && pages[activePage]}

        </div>
      </main>
    </div>
  );
}

export default App;
