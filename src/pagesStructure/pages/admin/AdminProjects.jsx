import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProjects() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function handleFilter() {
    setAppliedSearch(search.trim().toLowerCase());
    setAppliedStatus(status);
  }

  function statusLabel(projectStatus) {
    if (projectStatus === "in-progress") return "قيد التنفيذ";
    if (projectStatus === "completed") return "مكتمل";
    if (projectStatus === "approved") return "معتمد";
    if (projectStatus === "pending") return "بانتظار المراجعة";
    if (projectStatus === "rejected") return "مرفوض";
    if (projectStatus === "draft") return "مسودة";
    return projectStatus;
  }

  const filteredProjects = projects.filter((project) => {
    const title = project.title || "";
    const author = project.author?.fullName || "";
    const narrator = project.selectedNarrator?.fullName || "";

    const matchesSearch =
      title.toLowerCase().includes(appliedSearch) ||
      author.toLowerCase().includes(appliedSearch) ||
      narrator.toLowerCase().includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "all" ||
      project.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="page-section">
      <h1>مراقبة المشاريع</h1>

      <input
        className="books-search"
        type="search"
        placeholder="بحث في السجلات..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="all">كل الحالات</option>
        <option value="draft">مسودة</option>
        <option value="pending">بانتظار المراجعة</option>
        <option value="approved">معتمد</option>
        <option value="in-progress">قيد التنفيذ</option>
        <option value="completed">مكتمل</option>
        <option value="rejected">مرفوض</option>
      </select>

      <button
        className="button"
        type="button"
        onClick={handleFilter}
      >
        تصفية
      </button>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>جاري تحميل المشاريع...</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>المشروع</th>
                <th>المؤلف</th>
                <th>الراوي</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.map((project) => (
                <tr key={project._id}>
                  <td>{project.title}</td>

                  <td>
                    {project.author?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {project.selectedNarrator?.fullName || "لم يتم الاختيار"}
                  </td>

                  <td>{statusLabel(project.status)}</td>

                  <td>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setSelectedProject(project)}
                    >
                      عرض التفاصيل
                    </button>
                  </td>
                </tr>
              ))}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan="5">لا توجد نتائج مطابقة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedProject && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل المشروع</h2>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedProject.title}
            </p>

            <p>
              <strong>المؤلف:</strong>{" "}
              {selectedProject.author?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedProject.selectedNarrator?.fullName ||
                "لم يتم الاختيار"}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {statusLabel(selectedProject.status)}
            </p>

            <p>
              <strong>النوع:</strong>{" "}
              {selectedProject.genre || "—"}
            </p>

            <p>
              <strong>الميزانية:</strong>{" "}
              {selectedProject.budget != null
                ? `${selectedProject.budget} ر.س`
                : "—"}
            </p>

            <button
              className="button"
              type="button"
              onClick={() => setSelectedProject(null)}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminProjects;