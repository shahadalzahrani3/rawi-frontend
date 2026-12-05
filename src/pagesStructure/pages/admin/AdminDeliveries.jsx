import { useState } from "react";

const deliveries = [
  {
    id: 1,
    project: "رحلة إلى الأندلس",
    narrator: "عمر الحربي",
    submitted: "20 مايو",
    status: "بانتظار المؤلف",
  },
  {
    id: 2,
    project: "ظلال النخيل",
    narrator: "ليان منصور",
    submitted: "18 مايو",
    status: "تعديلات مطلوبة",
  },
  {
    id: 3,
    project: "مدن لا تنام",
    narrator: "خالد المصري",
    submitted: "12 مايو",
    status: "معتمد",
  },
];

function AdminDeliveries() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("الكل");

  const [selectedDelivery, setSelectedDelivery] = useState(null);

  function handleFilter() {
    setAppliedSearch(search.trim());
    setAppliedStatus(status);
  }

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.project.includes(appliedSearch) ||
      delivery.narrator.includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "الكل" ||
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
        <option value="الكل">كل الحالات</option>
        <option value="بانتظار المؤلف">بانتظار المؤلف</option>
        <option value="تعديلات مطلوبة">تعديلات مطلوبة</option>
        <option value="معتمد">معتمد</option>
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
              <th>الراوي</th>
              <th>تاريخ التسليم</th>
              <th>الحالة</th>
              <th>الإجراء</th>
            </tr>
          </thead>

          <tbody>
            {filteredDeliveries.map((delivery) => (
              <tr key={delivery.id}>
                <td>{delivery.project}</td>
                <td>{delivery.narrator}</td>
                <td>{delivery.submitted}</td>
                <td>{delivery.status}</td>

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
                <td colSpan="5">لا توجد نتائج مطابقة</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedDelivery && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل التسليم</h2>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedDelivery.project}
            </p>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedDelivery.narrator}
            </p>

            <p>
              <strong>تاريخ التسليم:</strong>{" "}
              {selectedDelivery.submitted}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {selectedDelivery.status}
            </p>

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