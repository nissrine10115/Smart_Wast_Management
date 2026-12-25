
function Navbar({ activePage, user }) {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const userName =
    user?.fullName || user?.name || "Administrateur";

  const userRole = user?.role || "Admin";

  return (
    <header className="topbar">
      <div className="navbar-title">
        <h1>{activePage}</h1>
        <p className="navbar-date">{today}</p>
      </div>

      <div className="top-actions">
        <div className="navbar-user">
          <div className="avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="navbar-user-info">
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
