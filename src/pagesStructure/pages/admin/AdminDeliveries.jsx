import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDeliveries() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/deliveries");
      setDeliveries(data.deliveries || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDeliveries();
  }, []);

  function handleFilter() {
    setAppliedSearch(search.trim().toLowerCase());
    setAppliedStatus(status);
  }

  function statusLabel(deliveryStatus) {
    if (deliveryStatus === "in-progress") return "قيد التنفيذ";
    if (deliveryStatus === "delivered") return "بانتظار المؤلف";
    if (deliveryStatus === "changes-requested") return "تعديلات مطلوبة";
    if (deliveryStatus === "completed") return "مكتمل";
    if (deliveryStatus === "declined") return "مرفوض";
    return deliveryStatus;
  }

  const filteredDeliveries = deliveries.filter((delivery) => {
    const project = delivery.project?.title || "";
    const narrator = delivery.narrator?.fullName || "";

    const matchesSearch =
      project.toLowerCase().includes(appliedSearch) ||
      narrator.toLowerCase().includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "all" ||
      delivery.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="page-section">
      <h1>مراقبة التسليمات</h1>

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
        <option value="in-progress">قيد التنفيذ</option>
        <option value="delivered">بانتظار المؤلف</option>
        <option value="changes-requested">تعديلات مطلوبة</option>
        <option value="completed">مكتمل</option>
        <option value="declined">مرفوض</option>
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
        <p>جاري تحميل التسليمات...</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>المشروع</th>
                <th>الراوي</th>
                <th>المؤلف</th>
                <th>آخر تحديث</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {filteredDeliveries.map((delivery) => (
                <tr key={delivery._id}>
                  <td>{delivery.project?.title || "غير معروف"}</td>

                  <td>
                    {delivery.narrator?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {delivery.author?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {delivery.updatedAt
                      ? new Date(delivery.updatedAt).toLocaleDateString(
                          "ar-SA"
                        )
                      : "—"}
                  </td>

                  <td>{statusLabel(delivery.status)}</td>

                  <td>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setSelectedDelivery(delivery)}
                    >
                      عرض التفاصيل
                    </button>
                  </td>
                </tr>
              ))}

              {filteredDeliveries.length === 0 && (
                <tr>
                  <td colSpan="6">لا توجد نتائج مطابقة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedDelivery && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل التسليم</h2>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedDelivery.project?.title || "غير معروف"}
            </p>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedDelivery.narrator?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>المؤلف:</strong>{" "}
              {selectedDelivery.author?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {statusLabel(selectedDelivery.status)}
            </p>

            <p>
              <strong>عدد التسجيلات:</strong>{" "}
              {selectedDelivery.recordings?.length || 0}
            </p>

            {selectedDelivery.authorComment && (
              <p>
                <strong>ملاحظة المؤلف:</strong>{" "}
                {selectedDelivery.authorComment}
              </p>
            )}

            <button
              className="button"
              type="button"
              onClick={() => setSelectedDelivery(null)}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminDeliveries;