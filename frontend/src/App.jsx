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

  // État de navigation entre les pages
  const [activePage, setActivePage] = useState("Dashboard");

  // États des données récupérées depuis MongoDB
  const [bins, setBins] = useState([]);
  const [collections, setCollections] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [zones, setZones] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // États de gestion de l'application
  const [ledState, setLedState] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==================================================
  // 1. RÉCUPÉRATION DES DONNÉES DEPUIS LE BACKEND
  // ==================================================

  useEffect(() => {

    // Vérifier si l'utilisateur est connecté
    if (!user) {
      setBins([]);
      setAlerts([]);
      setMeasurements([]);
      setZones([]);
      setLoading(false);
      setError("");
      return;
    }

    // Vérifier la présence du token JWT
    const token = localStorage.getItem("token");

    if (!token || token === "undefined" || token === "null") {
      setError("Token manquant. Veuillez vous reconnecter.");
      setLoading(false);
      return;
    }

    // Éviter la mise à jour des états après le démontage du composant
    let cancelled = false;

    // Fonction de chargement des données
    const loadPoubelles = async () => {
      try {
        setLoading(true);
        setError("");

        // --------------------------------------------------
        // 1.1 Charger les poubelles depuis MongoDB
        // --------------------------------------------------
        const data = await getPoubelles();

        // Vérifier le format des données reçues
        if (!Array.isArray(data)) {
          throw new Error(
            "Le format des données reçues est incorrect."
          );
        }

        // Adapter les données du Backend au format du Frontend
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

        if (!cancelled) {
          setBins(formattedBins);
        }

        // --------------------------------------------------
        // 1.2 NOUVEAU : Charger les alertes depuis MongoDB
        // --------------------------------------------------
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
          console.error(
            "Erreur de récupération des alertes :",
            err
          );
        }

        // --------------------------------------------------
        // 1.3 Charger les mesures depuis MongoDB
        // --------------------------------------------------
        // Cette partie existait déjà dans l'ancienne version.
        // Elle est conservée pour afficher les mesures réelles.
        try {
          const measurementsData = await getMeasurements();

          if (!cancelled) {
            setMeasurements(
              Array.isArray(measurementsData)
                ? measurementsData
                : measurementsData?.data ||
                  measurementsData?.measurements ||
                  []
            );
          }
        } catch (err) {
          console.error(
            "Erreur de récupération des mesures :",
            err
          );
        }

        // --------------------------------------------------
        // 1.4 Charger les zones depuis MongoDB
        // --------------------------------------------------
        // Cette partie existait déjà et reste inchangée.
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
          console.error(
            "Erreur de récupération des zones :",
            err
          );
        }

      } catch (err) {
        // Gestion des erreurs lors du chargement des poubelles
        console.error(
          "Erreur de récupération des poubelles :",
          err
        );

        if (!cancelled) {
          setError(
            err.message ||
              "Impossible de charger les poubelles."
          );
        }

      } finally {
        // Arrêter l'indicateur de chargement
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // Exécuter le chargement des données
    loadPoubelles();

    // Nettoyage du useEffect
    return () => {
      cancelled = true;
    };

  }, [user]);

  // ==================================================
  // 2. GESTION DES COMMANDES LED VIA MQTT
  // ==================================================

  // Envoyer une commande LED au Backend
  // Le Backend transmet ensuite la commande à l'ESP32 via MQTT.
  const handleToggleLed = async (newState) => {
    try {
      await sendCommand(
        "ESP32_A",
        newState ? "LED_ON" : "LED_OFF"
      );

      // Mettre à jour l'état du LED après l'envoi réussi
      setLedState(newState);

    } catch (err) {
      console.error("Erreur commande LED :", err);

      alert(
        err.message || "Impossible d'envoyer la commande LED."
      );
    }
  };

  // ==================================================
  // 3. NOUVEAU : GESTION DE LA FERMETURE DES ALERTES
  // ==================================================

  // Envoyer une demande de fermeture au Backend
  const handleCloseAlert = async (id) => {
    try {
      await closeAlert(id);

      // Mettre à jour l'état de l'alerte dans le Frontend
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

  // ==================================================
  // 4. GESTION DE LA VIDANGE DES POUBELLES
  // ==================================================

  // La route Backend de vidange n'est pas encore intégrée ici.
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
setCollections(collectionsData);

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
    setError("");
  };

  // ==================================================
  // 6. CALCUL DES STATISTIQUES
  // ==================================================

  // Calculer le taux moyen de remplissage
  const average = bins.length
    ? Math.round(
        bins.reduce((sum, bin) => sum + bin.level, 0) /
          bins.length
      )
    : 0;

  // Compter les poubelles ayant un niveau critique (>= 80%)
  const critical = bins.filter(
    (bin) => bin.level >= 80
  ).length;

  // Trier les poubelles du niveau le plus élevé au plus faible
  const sortedBins = [...bins].sort(
    (a, b) => b.level - a.level
  );

  // ==================================================
  // 7. ORGANISATION DES PAGES DE L'APPLICATION
  // ==================================================

  const pages = {

    // Page Dashboard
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

    // Page des poubelles
    Poubelles: (
      <Poubelles
        bins={bins}
        emptyBin={emptyBin}
      />
    ),

    // Page des zones
    Zones: (
      <Zones bins={bins} zones={zones} />
    ),
// Page des collectes
Collectes: (
  <Collectes
    sortedBins={sortedBins}
    collections={collections}
    onDeclareCollection={emptyBin} // MODIFICATION : connecter la déclaration au Backend
  />
),

    // Page des alertes
    // NOUVEAU : transmettre les alertes réelles et la fonction de fermeture
    Alertes: (
      <Alertes
        alerts={alerts}
        onCloseAlert={handleCloseAlert}
        user={user}
      />
    ),

    // Page des statistiques
    Statistiques: (
      <Statistiques
        bins={bins}
        average={average}
        critical={critical}
      />
    ),
  };

  // ==================================================
  // 8. AFFICHAGE DE L'APPLICATION
  // ==================================================

  // Si l'utilisateur n'est pas connecté, afficher Login
  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">

      {/* Barre latérale de navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        onLogout={handleLogout}
      />

      <main className="main">

        {/* Barre supérieure */}
        <Navbar
          activePage={activePage}
          user={user}
        />

        {/* Contenu de la page sélectionnée */}
        <div className="page-content">

          {/* Indicateur de chargement */}
          {loading && (
            <p>Chargement des données...</p>
          )}

          {/* Affichage des erreurs */}
          {error && (
            <p style={{ color: "red", padding: "15px" }}>
              Erreur : {error}
            </p>
          )}

          {/* Afficher la page si le chargement est terminé */}
          {!loading && !error && pages[activePage]}

        </div>
      </main>
    </div>
  );
}

export default App;
