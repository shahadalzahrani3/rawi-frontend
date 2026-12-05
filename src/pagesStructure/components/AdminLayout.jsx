import { Link, Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

function readSession() {
  try {
    return JSON.parse(
      sessionStorage.getItem("rawiDemoUser") || "null"
    );
  } catch {
    return null;
  }
}

function AdminLayout() {
  const session = readSession();

  if (!session || session.role !== "admin") {
    return (
      <main className="utility-page" dir="rtl">
        <section className="utility-card">
          <h1>يرجى تسجيل الدخول كمسؤول أولاً</h1>

          <Link to="/login" className="button button-dark">
            تسجيل الدخول
          </Link>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-app" dir="rtl">
      <AdminTopbar name={session.name} />

      <div className="admin-body">
        <AdminSidebar />

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;