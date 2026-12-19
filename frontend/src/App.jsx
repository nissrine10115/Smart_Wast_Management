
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

const INITIAL_BINS = [
  {
    id: "A",
    name: "Poubelle A",
    zone: "Zone A",
    type: "PLASTIC",
    source: "Simulée",
    level: 85,
  },
  {
    id: "B",
    name: "Poubelle B",
    zone: "Zone B",
    type: "PAPER",
    source: "Simulée",
    level: 62,
  },
  {
    id: "C",
    name: "Poubelle C",
    zone: "Zone C",
    type: "ORGANIC",
    source: "Simulée",
    level: 35,
  },
];

const INITIAL_MEASUREMENTS = [
  { id: 1, binName: "Poubelle A", fillRate: 85, source: "Simulée", timestamp: "18/12/2026 09:00" },
  { id: 2, binName: "Poubelle B", fillRate: 62, source: "Simulée", timestamp: "18/12/2026 09:05" },
  { id: 3, binName: "Poubelle C", fillRate: 35, source: "Simulée", timestamp: "18/12/2026 09:10" },
  { id: 4, binName: "Poubelle A", fillRate: 72, source: "Simulée", timestamp: "17/12/2026 15:30" },
  { id: 5, binName: "Poubelle B", fillRate: 48, source: "Simulée", timestamp: "17/12/2026 15:35" },
  { id: 6, binName: "Poubelle C", fillRate: 25, source: "Simulée", timestamp: "17/12/2026 15:40" },
];

function App() {
  const { user, logout } = useAuth();
  const [activePage, setActivePage] = useState("Dashboard");
  const [bins, setBins] = useState(INITIAL_BINS);
  const [collections, setCollections] = useState([]);
  const [ledState, setLedState] = useState(false);
  const [measurements] = useState(INITIAL_MEASUREMENTS);

  // Déclarer une collecte et vider la poubelle
  const emptyBin = (id) => {
    const bin = bins.find((item) => item.id === id);

    if (!bin || bin.level === 0) return;

    const newCollection = {
      id: `${Date.now()}-${id}`,
      binName: bin.name,
      zone: bin.zone,
      date: new Date().toLocaleString("fr-FR"),
    };

    setCollections((previous) => [newCollection, ...previous]);

    setBins((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, level: 0 } : item
      )
    );
  };

  // Recevoir la déclaration depuis la page Collectes
  useEffect(() => {
    const handleCollection = (event) => {
      emptyBin(event.detail.binId);
    };

    window.addEventListener("declare-collection", handleCollection);

    return () => {
      window.removeEventListener("declare-collection", handleCollection);
    };
  }, [bins]);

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
          {pages[activePage] || pages.Dashboard}
        </div>
      </main>
    </div>
  );
}

export default App;
