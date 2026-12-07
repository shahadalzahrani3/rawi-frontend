import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminCommission() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCommission() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/admin/commission");
        setSummary(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCommission();
  }, []);

  if (loading) {
    return (
      <section className="page-section">
        <h1>عمولة المنصة</h1>
        <p>جاري تحميل بيانات العمولة...</p>
      </section>
    );
  }

  return (
    <section className="page-section">
      <h1>عمولة المنصة</h1>

      {error && <p className="form-error">{error}</p>}

      {summary && (
        <div className="dashboard-grid">
          <article className="dashboard-card">
            <h2>نسبة العمولة</h2>
            <p>{summary.commissionPercentage}%</p>
          </article>

          <article className="dashboard-card">
            <h2>إجمالي المدفوعات</h2>
            <p>{summary.totalPayments} ر.س</p>
          </article>

          <article className="dashboard-card">
            <h2>إجمالي عمولة المنصة</h2>
            <p>{summary.totalCommission} ر.س</p>
          </article>

          <article className="dashboard-card">
            <h2>إجمالي مستحقات الرواة</h2>
            <p>{summary.totalNarratorEarnings} ر.س</p>
          </article>

          <article className="dashboard-card">
            <h2>عدد العمليات المدفوعة</h2>
            <p>{summary.transactionCount}</p>
          </article>
        </div>
      )}
    </section>
  );
}

export default AdminCommission;