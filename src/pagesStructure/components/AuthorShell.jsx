import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import "../pages/narrator/narrator.css";

// Same layout and style as the narrator pages (topbar + numbered sidebar),
// so the author and narrator sides of Rawi look consistent.

const links = [
  { to: "/author/dashboard", label: "لوحة التحكم" },
  { to: "/books", label: "مشاريعي" },
  { to: "/upload", label: "إضافة كتاب" },
  { to: "/auditions", label: "تجارب الأداء" },
  { to: "/author/deliveries", label: "التسليمات والدفع" },
  { to: "/profile", label: "الملف الشخصي" }
];

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem("rawiDemoUser") || "null") || {};
  } catch {
    return {};
  }
}

function AuthorShell() {
  const navigate = useNavigate();
  const name = readSession().name || "مؤلف";

  const handleLogout = () => {
    sessionStorage.removeItem("rawiDemoUser");
    sessionStorage.removeItem("rawiToken");
    navigate("/login");
  };

  return (
    <div className="nr-app" dir="rtl">
      <header className="nr-topbar">
        <Link to="/" className="brand">
          <strong>راوي</strong>
          <small>R A W I</small>
        </Link>

        <nav className="nr-topbar-links" aria-label="الروابط الرئيسية">
          <NavLink to="/" end>الرئيسية</NavLink>
          <NavLink to="/books">مشاريعي</NavLink>
          <NavLink to="/profile">الملف الشخصي</NavLink>
        </nav>

        <div className="nr-topbar-user">
          <span className="nr-circle nr-avatar" aria-hidden="true">{name.trim().charAt(0)}</span>
          <strong className="nr-user-name">{name}</strong>
          <button type="button" className="nr-logout" onClick={handleLogout}>خروج</button>
        </div>
      </header>

      <div className="nr-body">
        <aside className="nr-sidebar">
          <p className="nr-sidebar-label">مساحة المؤلف</p>
          <nav className="nr-sidebar-nav" aria-label="قائمة المؤلف">
            {links.map((link, index) => (
              <NavLink key={link.to} to={link.to}>
                <span className="nr-sidebar-num">{String(index + 1).padStart(2, "0")}</span>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="nr-help">
            <strong>تحتاج مساعدة؟</strong>
            <p>راجع دليل استخدام المنصة أو تواصل مع الدعم.</p>
            <a href="mailto:support@rawi.sa">فتح مركز المساعدة</a>
          </div>
        </aside>

        <main className="nr-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AuthorShell;
