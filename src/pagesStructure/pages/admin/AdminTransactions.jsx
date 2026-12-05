import { useState } from "react";

const transactions = [
  {
    id: 1,
    transactionId: "RW-0842",
    project: "رحلة إلى الأندلس",
    parties: "سارة ← عمر",
    amount: "7,475 ر.س",
    status: "نشط",
  },
  {
    id: 2,
    transactionId: "RW-0838",
    project: "مدن لا تنام",
    parties: "ماجد ← خالد",
    amount: "4,600 ر.س",
    status: "مكتمل",
  },
  {
    id: 3,
    transactionId: "RW-0831",
    project: "مرافئ بعيدة",
    parties: "هند ← ليان",
    amount: "6,900 ر.س",
    status: "مكتمل",
  },
];

function AdminTransactions() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("الكل");

  const [selectedTransaction, setSelectedTransaction] =
    useState(null);

  function handleFilter() {
    setAppliedSearch(search.trim());
    setAppliedStatus(status);
  }

  const filteredTransactions = transactions.filter(
    (transaction) => {
      const matchesSearch =
        transaction.transactionId.includes(appliedSearch) ||
        transaction.project.includes(appliedSearch) ||
        transaction.parties.includes(appliedSearch);

      const matchesStatus =
        appliedStatus === "الكل" ||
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
        <option value="الكل">كل الحالات</option>
        <option value="نشط">نشط</option>
        <option value="مكتمل">مكتمل</option>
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
              <th>رقم العملية</th>
              <th>المشروع</th>
              <th>الأطراف</th>
              <th>المبلغ</th>
              <th>الإجراء</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{transaction.transactionId}</td>
                <td>{transaction.project}</td>
                <td>{transaction.parties}</td>
                <td>{transaction.amount}</td>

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
                <td colSpan="5">لا توجد نتائج مطابقة</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedTransaction && (
        <div className="admin-details-overlay">
          <div className="admin-details-modal">
            <h2>تفاصيل المعاملة</h2>

            <p>
              <strong>رقم العملية:</strong>{" "}
              {selectedTransaction.transactionId}
            </p>

            <p>
              <strong>المشروع:</strong>{" "}
              {selectedTransaction.project}
            </p>

            <p>
              <strong>الأطراف:</strong>{" "}
              {selectedTransaction.parties}
            </p>

            <p>
              <strong>المبلغ:</strong>{" "}
              {selectedTransaction.amount}
            </p>

            <p>
              <strong>الحالة:</strong>{" "}
              {selectedTransaction.status}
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