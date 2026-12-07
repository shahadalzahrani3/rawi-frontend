import { useEffect, useState } from "react";
import { getMyProjects } from "../../api/projects";
import { apiRequest } from "../../api/client";

function AuthorDashboard() {
  const [projects, setProjects] = useState([]);
  const [auditions, setAuditions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyProjects(), apiRequest("/auditions/received")])
      .then(([projectData, auditionData]) => {
        setProjects(projectData.projects);
        setAuditions(auditionData.auditions);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const count = (status) => projects.filter((p) => p.status === status).length;
  const show = (value) => (loading ? "…" : value);

  return (
    <section className="page-section">
      <h1>لوحة التحكم</h1>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="dashboard-grid">
        <article className="dashboard-card">
          <h2>مشاريع نشطة</h2>
          <p>{show(count("in-progress"))}</p>
        </article>

        <article className="dashboard-card">
          <h2>بانتظار الموافقة</h2>
          <p>{show(count("pending"))}</p>
        </article>

        <article className="dashboard-card">
          <h2>تجارب أداء</h2>
          <p>{show(auditions.length)}</p>
        </article>

        <article className="dashboard-card">
          <h2>مشاريع مكتملة</h2>
          <p>{show(count("completed"))}</p>
        </article>
      </div>
    </section>
  );
}

export default AuthorDashboard;