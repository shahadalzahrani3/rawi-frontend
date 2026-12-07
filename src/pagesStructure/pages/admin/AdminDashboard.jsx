import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    pendingProjects: 0,
    activeProjects: 0,
    deliveries: 0,
    totalPayments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [
          usersData,
          projectsData,
          deliveriesData,
          transactionsData,
        ] = await Promise.all([
          apiRequest("/admin/users"),
          apiRequest("/admin/projects"),
          apiRequest("/admin/deliveries"),
          apiRequest("/admin/transactions"),
        ]);

        const projects = projectsData.projects || [];
        const payments = transactionsData.payments || [];

        setStats({
          users: usersData.users?.length || 0,

          pendingProjects: projects.filter(
            (project) => project.status === "pending"
          ).length,

          activeProjects: projects.filter(
            (project) => project.status === "in-progress"
          ).length,

          deliveries: deliveriesData.deliveries?.length || 0,

          totalPayments: payments.reduce(
            (total, payment) => total + (payment.amount || 0),
            0
          ),
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <section className="page-section">
      <h1>نظرة عامة على المنصة</h1>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>جاري تحميل بيانات لوحة التحكم...</p>
      ) : (
        <div className="dashboard-grid">
          <article className="dashboard-card">
            <h2>المستخدمون المسجلون</h2>
            <p>{stats.users}</p>
          </article>

          <article className="dashboard-card">
            <h2>بانتظار الاعتماد</h2>
            <p>{stats.pendingProjects}</p>
          </article>

          <article className="dashboard-card">
            <h2>المشاريع الجارية</h2>
            <p>{stats.activeProjects}</p>
          </article>

          <article className="dashboard-card">
            <h2>التسليمات</h2>
            <p>{stats.deliveries}</p>
          </article>

          <article className="dashboard-card">
            <h2>إجمالي المعاملات</h2>
            <p>{stats.totalPayments} ر.س</p>
          </article>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;