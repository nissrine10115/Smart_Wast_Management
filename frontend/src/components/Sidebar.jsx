
const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "Poubelles", icon: "▤" },
  { name: "Zones", icon: "⌖" },
  { name: "Collectes", icon: "♻" },
  { name: "Alertes", icon: "⚠" },
  { name: "Statistiques", icon: "▥" },
  { name: "Priorités", icon: "↗" },
  { name: "Commandes ESP32", icon: "💡" },
];

function Sidebar({ activePage, setActivePage, user, onLogout }) {
  const userName = user?.fullName || user?.name || "Administrateur";
  const userRole = user?.role || "Admin";

  return (
    <aside className="sidebar">

      {/* LOGO */}
      <div className="brand">
        <span className="brand-icon">♻</span>

        <div>
          <h2>Smart Waste</h2>
          <p>Management System</p>
        </div>
      </div>

      {/* MENU */}
      <p className="menu-label">MENU PRINCIPAL</p>

      {menuItems.map((item) => (
        <button
          key={item.name}
          className={`menu-item ${
            activePage === item.name ? "active" : ""
          }`}
          onClick={() => setActivePage(item.name)}
        >
          <span>{item.icon}</span>
          {item.name}
        </button>
      ))}

      {/* PROFIL ET DECONNEXION */}
      <div className="sidebar-bottom">

        <div className="profile">
          <div className="avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
        >
          <span>↪</span>
          Déconnexion
        </button>

      </div>
    </aside>
  );
}

export default Sidebar;
