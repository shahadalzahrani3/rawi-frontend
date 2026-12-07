import { useNarrator } from "../../context/NarratorContext";
import { COMMISSION_RATE } from "../../data/narratorData";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatMoney } from "../../utils/narratorHelpers";

// Payment status from the API -> label and colour
const PAYMENT_STATUS = {
  paid: { label: "تم التحويل", tone: "success" },
  pending: { label: "قيد المعالجة", tone: "pending" },
  refunded: { label: "مسترد", tone: "muted" }
};

function Payments() {
  const { state } = useNarrator();

  // state.payments comes from GET /payments/mine.
  // The server already calculated the 15% commission and the narrator's net amount.
  const rows = state.payments;

  const sumBy = (status) =>
    rows.filter((r) => r.status === status).reduce((sum, r) => sum + r.net, 0);
  const countBy = (status) => rows.filter((r) => r.status === status).length;

  const totalCommission = rows.reduce((sum, r) => sum + r.commission, 0);

  const cards = [
    { label: "إجمالي المستلم", value: formatMoney(sumBy("paid")), note: `من ${countBy("paid")} مشاريع` },
    { label: "قيد المعالجة", value: formatMoney(sumBy("pending")), note: `${countBy("pending")} دفعات بانتظار التحويل` },
    { label: "عمولة المنصة", value: formatMoney(totalCommission), note: `${Math.round(COMMISSION_RATE * 100)}% من كل مشروع` }
  ];

  return (
    <>
      <PageHeader eyebrow="FR-N10" title="المدفوعات" />

      {state.loadError && (
        <p className="form-error nr-page-alert" role="alert">
          تعذر تحميل المدفوعات: {state.loadError}
        </p>
      )}

      <div className="nr-stats nr-stats-3">
        {cards.map((card) => (
          <article className="nr-card nr-stat" key={card.label}>
            <h2>{card.label}</h2>
            <p className="nr-stat-value">{card.value}</p>
            <p className="nr-stat-note">{card.note}</p>
          </article>
        ))}
      </div>

      {state.loading ? (
        <div className="nr-card nr-empty-card">
          <p className="nr-empty">جارٍ تحميل المدفوعات...</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="nr-card nr-empty-card">
          <p className="nr-empty">لا توجد مدفوعات بعد.</p>
        </div>
      ) : (
        <div className="nr-card nr-table-card">
          <table className="nr-table">
            <thead>
              <tr>
                <th>المشروع</th>
                <th>المبلغ المتفق</th>
                <th>عمولة المنصة ({Math.round(COMMISSION_RATE * 100)}%)</th>
                <th>صافي المستحق</th>
                <th>الحالة</th>
                <th>تاريخ التحويل</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="المشروع">{row.projectTitle}</td>
                  <td data-label="المبلغ المتفق">{formatMoney(row.amount)}</td>
                  <td data-label="عمولة المنصة">{formatMoney(row.commission)}</td>
                  <td data-label="صافي المستحق">{formatMoney(row.net)}</td>
                  <td data-label="الحالة"><StatusBadge status={PAYMENT_STATUS[row.status] || PAYMENT_STATUS.pending} /></td>
                  <td data-label="تاريخ التحويل">{formatDate(row.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="nr-footnote">
        لا يمكن للراوي الاطلاع إلا على مدفوعاته المرتبطة بمشاريعه. تتحدث الحالة بعد نجاح معالجة المؤلف للدفع.
      </p>
    </>
  );
}

export default Payments;