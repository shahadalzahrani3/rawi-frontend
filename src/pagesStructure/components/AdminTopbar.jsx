import { Link, NavLink, useNavigate } from "react-router-dom";

function AdminTopbar({ name }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("rawiDemoUser");
     sessionStorage.removeItem("rawiToken");
    navigate("/login");
  };

  return (
    <header className="admin-topbar">
      <Link to="/" className="brand">
        <strong>راوي</strong>
        <small>R A W I</small>
      </Link>

      <nav className="admin-topbar-links" aria-label="الروابط الرئيسية">
        <NavLink to="/" end>
          الرئيسية
        </NavLink>

        <NavLink to="/admin/dashboard">
          لوحة التحكم
        </NavLink>

        <NavLink to="/admin/profile">
          الملف الشخصي
        </NavLink>
      </nav>

      <div className="admin-topbar-user">
        <span className="admin-circle admin-avatar" aria-hidden="true">
          {name.trim().charAt(0)}
        </span>

        <strong className="admin-user-name">
          {name}
        </strong>

        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
        >
          خروج
        </button>
      </div>
    </header>
  );
}

export default AdminTopbar;