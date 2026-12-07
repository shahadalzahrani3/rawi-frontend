import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminAuditions() {
  const [auditions, setAuditions] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const [selectedAudition, setSelectedAudition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAuditions() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/auditions");
      setAuditions(data.auditions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAuditions();
  }, []);

  function handleFilter() {
    setAppliedSearch(search.trim().toLowerCase());
    setAppliedStatus(status);
  }

  function statusLabel(auditionStatus) {
    if (auditionStatus === "accepted") return "مقبولة";
    if (auditionStatus === "rejected") return "مرفوضة";
    if (auditionStatus === "pending") return "قيد المراجعة";
    return auditionStatus;
  }

  const filteredAuditions = auditions.filter((audition) => {
    const narrator = audition.narrator?.fullName || "";
    const project = audition.project?.title || "";

    const matchesSearch =
      narrator.toLowerCase().includes(appliedSearch) ||
      project.toLowerCase().includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "all" ||
      audition.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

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
        <option value="all">كل الحالات</option>
        <option value="accepted">مقبولة</option>
        <option value="rejected">مرفوضة</option>
        <option value="pending">قيد المراجعة</option>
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
        <p>جاري تحميل تجارب الأداء...</p>
      ) : (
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
                <tr key={audition._id}>
                  <td>
                    {audition.narrator?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {audition.project?.title || "غير معروف"}
                  </td>

                  <td>
                    {audition.createdAt
                      ? new Date(audition.createdAt).toLocaleDateString(
                          "ar-SA"
                        )
                      : "—"}
                  </td>

                  <td>{statusLabel(audition.status)}</td>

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
      )}

      {selectedAudition && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل تجربة الأداء</h2>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedAudition.narrator?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedAudition.project?.title || "غير معروف"}
            </p>

            <p>
              <strong>تاريخ الإرسال:</strong>{" "}
              {selectedAudition.createdAt
                ? new Date(
                    selectedAudition.createdAt
                  ).toLocaleDateString("ar-SA")
                : "—"}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {statusLabel(selectedAudition.status)}
            </p>

            {selectedAudition.note && (
              <p>
                <strong>ملاحظة:</strong>{" "}
                {selectedAudition.note}
              </p>
            )}

            {selectedAudition.audioUrl && (
              <p>
                <strong>التسجيل:</strong>{" "}
                <a
                  href={selectedAudition.audioUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  فتح التسجيل
                </a>
              </p>
            )}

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