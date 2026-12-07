import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("rawiDemoUser");
    sessionStorage.removeItem("rawiToken");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <h2 className="sidebar-brand">RAWI</h2>
      <nav aria-label="التنقل الرئيسي">
        <NavLink to="/author/dashboard">لوحة التحكم</NavLink>
        <NavLink to="/books">مشاريعي</NavLink>
        <NavLink to="/profile">الملف الشخصي</NavLink>
        <NavLink to="/upload">إضافة كتاب</NavLink>
        <NavLink to="/auditions">تجارب الأداء</NavLink>
      </nav>
      <button className="sidebar-logout" type="button" onClick={handleLogout}>
        تسجيل الخروج
      </button>
    </aside>
  );
}

export default Sidebar;