
const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "Poubelles", icon: "▤" },
  { name: "Zones", icon: "⌖" },
  { name: "Collectes", icon: "♻" },
  { name: "Alertes", icon: "⚠" },
  { name: "Statistiques", icon: "▥" },
];

function Sidebar({ activePage, setActivePage, user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">♻</span>
        <div>
          <h2>Smart Waste</h2>
          <p>Management System</p>
        </div>
      </div>

      <p className="menu-label">MENU PRINCIPAL</p>

      {menuItems.map((item) => (
        <button
          key={item.name}
          className={`menu-item ${activePage === item.name ? "active" : ""}`}
          onClick={() => setActivePage(item.name)}
        >
          <span>{item.icon}</span>
          {item.name}
        </button>
      ))}

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">
            {user?.name?.charAt(0) || "A"}
          </div>
          <div>
            <strong>{user?.name || "Administrateur"}</strong>
            <small>{user?.role || "Admin"}</small>
          </div>
        </div>

        <button className="logout-button" onClick={onLogout}>
          <span>↪</span>
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
