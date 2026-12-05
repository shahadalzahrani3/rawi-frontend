import { useState } from "react";

const projects = [
  {
    id: 1,
    project: "ظلال النخيل",
    author: "سارة العتيبي",
    narrator: "عمر الحربي",
    progress: "65%",
  },
  {
    id: 2,
    project: "مرافئ بعيدة",
    author: "هند القحطاني",
    narrator: "ليان منصور",
    progress: "30%",
  },
  {
    id: 3,
    project: "مدن لا تنام",
    author: "ماجد سالم",
    narrator: "خالد المصري",
    progress: "بانتظار التسليم",
  },
];

function AdminProjects() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("الكل");

  const [selectedProject, setSelectedProject] = useState(null);

  function handleFilter() {
    setAppliedSearch(search.trim());
    setAppliedStatus(status);
  }

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.project.includes(appliedSearch) ||
      project.author.includes(appliedSearch) ||
      project.narrator.includes(appliedSearch);

    const projectStatus =
      project.progress === "بانتظار التسليم"
        ? "بانتظار التسليم"
        : "قيد التنفيذ";

    const matchesStatus =
      appliedStatus === "الكل" ||
      projectStatus === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="page-section">
      <h1>المشاريع الجارية</h1>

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
        <option value="الكل">كل الحالات</option>
        <option value="قيد التنفيذ">قيد التنفيذ</option>
        <option value="بانتظار التسليم">بانتظار التسليم</option>
      </select>

      <button
        className="button"
        type="button"
        onClick={handleFilter}
      >
        تصفية
      </button>

      <div className="books-table-wrap">
        <table className="books-table">
          <thead>
            <tr>
              <th>المشروع</th>
              <th>المؤلف</th>
              <th>الراوي</th>
              <th>التقدم</th>
              <th>الإجراء</th>
            </tr>
          </thead>

          <tbody>
            {filteredProjects.map((project) => (
              <tr key={project.id}>
                <td>{project.project}</td>
                <td>{project.author}</td>
                <td>{project.narrator}</td>
                <td>{project.progress}</td>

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

      {selectedProject && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل المشروع</h2>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedProject.project}
            </p>

            <p>
              <strong>المؤلف:</strong>{" "}
              {selectedProject.author}
            </p>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedProject.narrator}
            </p>

            <p>
              <strong>التقدم:</strong>{" "}
              {selectedProject.progress}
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