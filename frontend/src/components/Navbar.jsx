
function Navbar({ activePage, user }) {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="topbar">
      <div className="navbar-title">
        <p className="breadcrumb">
          Smart Waste / Gestion des déchets / {activePage}
        </p>
        <h1>{activePage}</h1>
        <p className="navbar-date">{today}</p>
      </div>

      <div className="top-actions">
        <span className="online">
          <i></i>
          Interface de démonstration
        </span>

        <div className="navbar-user">
          <div className="avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div className="navbar-user-info">
            <strong>{user?.name || "Administrateur"}</strong>
            <small>{user?.role || "Admin"}</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
