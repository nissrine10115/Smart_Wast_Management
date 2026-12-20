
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

function App() {
  const { user, logout } = useAuth();
  const [activePage, setActivePage] = useState("Dashboard");

  const [bins, setBins] = useState([]);
  const [collections] = useState([]);
  const [measurements] = useState([]);

  const [ledState, setLedState] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Récupérer les poubelles depuis le Backend
  useEffect(() => {
    const loadPoubelles = async () => {
      try {
        setLoading(true);
        setError("");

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

        setBins(formattedBins);
      } catch (err) {
        console.error("Erreur de récupération des poubelles :", err);
        setError(err.message || "Impossible de charger les poubelles.");
      } finally {
        setLoading(false);
      }
    };

    loadPoubelles();
  }, []);

  // Le Backend ne possède pas encore de route pour vider une poubelle.
  const emptyBin = () => {
    alert("La fonction vider une poubelle n'est pas encore disponible dans le Backend.");
  };

  const handleLogout = () => {
    logout();
    setActivePage("Dashboard");
    setLedState(false);
  };

  const average = bins.length
    ? Math.round(
        bins.reduce((sum, bin) => sum + bin.level, 0) / bins.length
      )
    : 0;

  const critical = bins.filter((bin) => bin.level >= 80).length;

  const sortedBins = [...bins].sort(
    (a, b) => b.level - a.level
  );

  const pages = {
    Dashboard: (
      <Dashboard
        bins={bins}
        critical={critical}
        average={average}
        emptyBin={emptyBin}
        ledState={ledState}
        onToggleLed={setLedState}
        measurements={measurements}
      />
    ),

    Poubelles: (
      <Poubelles bins={bins} emptyBin={emptyBin} />
    ),

    Zones: (
      <Zones bins={bins} />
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
