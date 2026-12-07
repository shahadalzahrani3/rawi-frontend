import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyProjects } from "../../api/projects";
import { apiRequest } from "../../api/client";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { formatMoney, formatRelative } from "../utils/narratorHelpers";
import { AUDITION_STATUS, PROJECT_STATUS } from "../utils/authorHelpers";

function readName() {
  try {
    return JSON.parse(sessionStorage.getItem("rawiDemoUser") || "null")?.name || "";
  } catch {
    return "";
  }
}

function AuthorDashboard() {
  const [projects, setProjects] = useState([]);
  const [auditions, setAuditions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Real data: GET /projects/mine, /auditions/received, /payments/mine
  useEffect(() => {
    Promise.all([getMyProjects(), apiRequest("/auditions/received"), apiRequest("/payments/mine")])
      .then(([projectData, auditionData, paymentData]) => {
        setProjects(projectData.projects);
        setAuditions(auditionData.auditions);
        setPayments(paymentData.payments);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const count = (status) => projects.filter((p) => p.status === status).length;
  const newAuditions = auditions.filter((a) => a.status === "pending").length;
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const show = (value) => (loading ? "…" : value);

  const stats = [
    { label: "مشاريع قيد التسجيل", value: show(count("in-progress")), note: `${show(count("completed"))} مكتملة` },
    { label: "بانتظار الموافقة", value: show(count("pending")), note: `${show(count("approved"))} مفتوحة للتجارب` },
    { label: "تجارب أداء مستلمة", value: show(auditions.length), note: `${show(newAuditions)} بانتظار قرارك` },
    { label: "إجمالي المدفوعات", value: loading ? "…" : formatMoney(totalPaid), note: `${show(payments.length)} دفعات` }
  ];

  const recentProjects = [...projects]
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .slice(0, 5);
  const latestAuditions = auditions.slice(0, 4);
  const firstName = readName().split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow="لوحة التحكم"
        title={firstName ? `مرحباً، ${firstName}` : "مرحباً"}
        subtitle="تابع كتبك وتجارب الأداء والتسليمات من مكان واحد."
      >
        <Link className="button button-dark" to="/upload">إضافة كتاب</Link>
      </PageHeader>

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}

      <div className="nr-stats">
        {stats.map((stat) => (
          <article className="nr-card nr-stat" key={stat.label}>
            <h2>{stat.label}</h2>
            <p className="nr-stat-value">{stat.value}</p>
            <p className="nr-stat-note">{stat.note}</p>
          </article>
        ))}
      </div>

      <div className="nr-dash-grid">
        <section className="nr-card">
          <div className="nr-card-head">
            <h2>آخر المشاريع</h2>
            <Link to="/books">عرض الكل</Link>
          </div>

          {loading ? (
            <p className="nr-empty">جارٍ التحميل...</p>
          ) : recentProjects.length === 0 ? (
            <p className="nr-empty">لم تضف أي كتاب بعد.</p>
          ) : (
            <table className="nr-table">
              <thead>
                <tr>
                  <th>المشروع</th>
                  <th>الحالة</th>
                  <th>آخر تحديث</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project) => (
                  <tr key={project._id}>
                    <td data-label="المشروع">{project.title}</td>
                    <td data-label="الحالة"><StatusBadge status={PROJECT_STATUS[project.status]} /></td>
                    <td data-label="آخر تحديث">{formatRelative(project.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="nr-card">
          <div className="nr-card-head">
            <h2>أحدث تجارب الأداء</h2>
            <Link to="/auditions">عرض الكل</Link>
          </div>

          {loading ? (
            <p className="nr-empty">جارٍ التحميل...</p>
          ) : latestAuditions.length === 0 ? (
            <p className="nr-empty">لا توجد تجارب أداء بعد.</p>
          ) : (
            <ul className="nr-notes">
              {latestAuditions.map((audition) => (
                <li key={audition._id}>
                  <strong>{audition.narrator?.fullName || "راوٍ"} · {audition.project?.title}</strong>
                  <span>
                    {AUDITION_STATUS[audition.status]?.label} · {formatRelative(audition.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default AuthorDashboard;
