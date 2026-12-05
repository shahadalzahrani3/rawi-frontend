import { useState } from "react";

const auditions = [
  {
    id: 1,
    narrator: "عمر الحربي",
    project: "ظلال النخيل",
    submitted: "18 مايو",
    status: "مقبولة",
  },
  {
    id: 2,
    narrator: "ليان منصور",
    project: "ظلال النخيل",
    submitted: "17 مايو",
    status: "غير مختارة",
  },
  {
    id: 3,
    narrator: "خالد المصري",
    project: "مرافئ بعيدة",
    submitted: "15 مايو",
    status: "قيد المراجعة",
  },
];

function AdminAuditions() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("الكل");

  const [selectedAudition, setSelectedAudition] = useState(null);

  const filteredAuditions = auditions.filter((audition) => {
    const matchesSearch =
      audition.narrator.includes(appliedSearch) ||
      audition.project.includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "الكل" ||
      audition.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  function handleFilter() {
    setAppliedSearch(search.trim());
    setAppliedStatus(status);
  }

  return (
    <section className="page-section">
      <h1>مراقبة تجارب الأداء</h1>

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
        <option value="مقبولة">مقبولة</option>
        <option value="غير مختارة">غير مختارة</option>
        <option value="قيد المراجعة">قيد المراجعة</option>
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
              <th>الراوي</th>
              <th>المشروع</th>
              <th>تاريخ الإرسال</th>
              <th>الحالة</th>
              <th>الإجراء</th>
            </tr>
          </thead>

          <tbody>
            {filteredAuditions.map((audition) => (
              <tr key={audition.id}>
                <td>{audition.narrator}</td>
                <td>{audition.project}</td>
                <td>{audition.submitted}</td>
                <td>{audition.status}</td>

                <td>
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() => setSelectedAudition(audition)}
                  >
                    عرض التفاصيل
                  </button>
                </td>
              </tr>
            ))}

            {filteredAuditions.length === 0 && (
              <tr>
                <td colSpan="5">
                  لا توجد نتائج مطابقة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedAudition && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل تجربة الأداء</h2>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedAudition.narrator}
            </p>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedAudition.project}
            </p>

            <p>
              <strong>تاريخ الإرسال:</strong>{" "}
              {selectedAudition.submitted}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {selectedAudition.status}
            </p>

            <button
              className="button"
              type="button"
              onClick={() => setSelectedAudition(null)}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminAuditions;