
import { useState, useEffect } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Poubelles from "./pages/Poubelles";
import Zones from "./pages/Zones";
import Collectes from "./pages/Collectes";
import Alertes from "./pages/Alertes";
import Statistiques from "./pages/Statistiques";

import { useAuth } from "./contexts/AuthContext";
import { getPoubelles } from "./services/poubelleService";
import { getMeasurements } from "./services/measurementService";
import { getZones } from "./services/zoneService";
import { sendCommand } from "./services/commandService";

function App() {
  const { user, logout } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");
  const [bins, setBins] = useState([]);
  const [collections] = useState([]);
const [measurements, setMeasurements] = useState([]);
const [zones, setZones] = useState([]);
  const [ledState, setLedState] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Récupérer les poubelles uniquement après la connexion
  useEffect(() => {
    // Si l'utilisateur n'est pas connecté, ne pas appeler le backend
    if (!user) {
      setBins([]);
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

    let cancelled = false;

    const loadPoubelles = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPoubelles();

        if (!Array.isArray(data)) {
          throw new Error(
            "Le format des données reçues est incorrect."
          );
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

        if (!cancelled) {
          setBins(formattedBins);
        }
        //-------------Modification pour récupérer les mesures----------------
          // Charger les mesures (une erreur ici ne bloque pas les poubelles)
        try {
          const measurementsData = await getMeasurements();

          if (!cancelled) {
            setMeasurements(
              Array.isArray(measurementsData)
                ? measurementsData
                : measurementsData?.data || measurementsData?.measurements || []
            );
          }
          //-----------------ici-----------------
             
          
        } catch (err) {
          console.error("Erreur de récupération des mesures :", err);
      } 
//-----------modification pour récupérer les zones----------------

        // Charger les zones (une erreur ici ne bloque pas les poubelles)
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
          console.error("Erreur de récupération des zones :", err);
        }
//--------------------------------------------------------------

     } catch (err) {
        console.error(
          "Erreur de récupération des poubelles :",
          
        );

        if (!cancelled) {
          setError(
            err.message || "Impossible de charger les poubelles."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };    

    loadPoubelles();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Le Backend ne possède pas encore de route pour vider une poubelle
  const emptyBin = () => {
    alert(
      "La fonction vider une poubelle n'est pas encore disponible dans le Backend."
    );
  };
  //---------------modification pour envoyer une commande LED----------------
  // Envoyer une commande LED au Backend
const handleToggleLed = async (newState) => {
  try {
    await sendCommand(
      "ESP32_A",
      newState ? "LED_ON" : "LED_OFF"
    );

    setLedState(newState);
  } catch (err) {
    console.error("Erreur commande LED :", err);
    alert(
      err.message || "Impossible d'envoyer la commande LED."
    );
  }
};
//----------------------------------------------------------------------

  // Déconnexion
  const handleLogout = () => {
    logout();
    setActivePage("Dashboard");
    setLedState(false);
    setBins([]);
    setError("");
  };

  // Calcul de la moyenne
  const average = bins.length
    ? Math.round(
        bins.reduce((sum, bin) => sum + bin.level, 0) / bins.length
      )
    : 0;

  // Nombre de poubelles critiques
  const critical = bins.filter(
    (bin) => bin.level >= 80
  ).length;

  // Trier les poubelles du niveau le plus élevé au plus faible
  const sortedBins = [...bins].sort(
    (a, b) => b.level - a.level
  );

  // Pages de l'application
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
      <Zones bins={bins} zones={zones} />
    ),

    Collectes: (
      <Collectes
        sortedBins={sortedBins}
        collections={collections}
      />
    ),

    Alertes: (
      <Alertes bins={bins} />
    ),

    Statistiques: (
      <Statistiques
        bins={bins}
        average={average}
        critical={critical}
      />
    ),
  };

  // Afficher la page de connexion si l'utilisateur n'est pas connecté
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
            <p>Chargement des poubelles...</p>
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
