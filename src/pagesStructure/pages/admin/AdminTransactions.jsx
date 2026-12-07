import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const [selectedTransaction, setSelectedTransaction] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTransactions() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/transactions");
      setTransactions(data.payments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  function handleFilter() {
    setAppliedSearch(search.trim().toLowerCase());
    setAppliedStatus(status);
  }

  function statusLabel(transactionStatus) {
    if (transactionStatus === "pending") return "معلق";
    if (transactionStatus === "paid") return "مدفوع";
    if (transactionStatus === "refunded") return "مسترد";
    return transactionStatus;
  }

  const filteredTransactions = transactions.filter(
    (transaction) => {
      const project = transaction.project?.title || "";
      const author = transaction.author?.fullName || "";
      const narrator = transaction.narrator?.fullName || "";
      const id = transaction._id || "";

      const matchesSearch =
        id.toLowerCase().includes(appliedSearch) ||
        project.toLowerCase().includes(appliedSearch) ||
        author.toLowerCase().includes(appliedSearch) ||
        narrator.toLowerCase().includes(appliedSearch);

      const matchesStatus =
        appliedStatus === "all" ||
        transaction.status === appliedStatus;

      return matchesSearch && matchesStatus;
    }
  );

  return (
    <section className="page-section">
      <h1>المعاملات والمدفوعات</h1>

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
        <option value="pending">معلق</option>
        <option value="paid">مدفوع</option>
        <option value="refunded">مسترد</option>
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
        <p>جاري تحميل المعاملات...</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>رقم العملية</th>
                <th>المشروع</th>
                <th>المؤلف</th>
                <th>الراوي</th>
                <th>المبلغ</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction._id}>
                  <td>{transaction._id}</td>

                  <td>
                    {transaction.project?.title || "غير معروف"}
                  </td>

                  <td>
                    {transaction.author?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {transaction.narrator?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {transaction.amount != null
                      ? `${transaction.amount} ر.س`
                      : "—"}
                  </td>

                  <td>{statusLabel(transaction.status)}</td>

                  <td>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() =>
                        setSelectedTransaction(transaction)
                      }
                    >
                      عرض التفاصيل
                    </button>
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="7">لا توجد نتائج مطابقة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedTransaction && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل المعاملة</h2>

            <p>
              <strong>رقم العملية:</strong>{" "}
              {selectedTransaction._id}
            </p>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedTransaction.project?.title || "غير معروف"}
            </p>

            <p>
              <strong>المؤلف:</strong>{" "}
              {selectedTransaction.author?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>الراوي:</strong>{" "}
              {selectedTransaction.narrator?.fullName || "غير معروف"}
            </p>

            <p>
              <strong>المبلغ:</strong>{" "}
              {selectedTransaction.amount} ر.س
            </p>

            <p>
              <strong>عمولة المنصة:</strong>{" "}
              {selectedTransaction.commission ?? 0} ر.س
            </p>

            <p>
              <strong>مبلغ الراوي:</strong>{" "}
              {selectedTransaction.narratorAmount ?? 0} ر.س
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {statusLabel(selectedTransaction.status)}
            </p>

            <button
              className="button"
              type="button"
              onClick={() => setSelectedTransaction(null)}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminTransactions;