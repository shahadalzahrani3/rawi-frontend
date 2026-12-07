import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { getMyProjects } from "../../api/projects";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatMoney, formatRelative } from "../utils/narratorHelpers";
import { DELIVERY_STATUS, PAYMENT_STATUS } from "../utils/authorHelpers";

// FR-A11: review the narrator's recordings, then pay and receive the audiobook
function AuthorDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [payments, setPayments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [comments, setComments] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // GET /deliveries/received, /payments/mine, /projects/mine
  const load = useCallback(async () => {
    try {
      const [deliveryData, paymentData, projectData] = await Promise.all([
        apiRequest("/deliveries/received"),
        apiRequest("/payments/mine"),
        getMyProjects()
      ]);
      setDeliveries(deliveryData.deliveries);
      setPayments(paymentData.payments);
      setProjects(projectData.projects);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (id, action, successText) => {
    setBusyId(id);
    setError("");
    try {
      await action();
      setMessage(successText);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // PATCH /deliveries/:id/review
  const review = (delivery, status) => {
    const authorComment = (comments[delivery._id] || "").trim();
    if (status === "changes-requested" && authorComment.length < 5) {
      setError("اكتب ملاحظاتك للراوي قبل طلب التعديلات.");
      return;
    }
    const texts = {
      completed: "تم اعتماد التسجيلات واكتمل المشروع.",
      "changes-requested": "تم إرسال طلب التعديلات للراوي.",
      declined: "تم رفض التسليم."
    };
    run(delivery._id, () =>
      apiRequest(`/deliveries/${delivery._id}/review`, { method: "PATCH", body: { status, authorComment } }),
      texts[status]
    );
  };

  // POST /payments. The server works out the 15% commission and the narrator's amount
  const pay = (project) => {
    if (!window.confirm(`دفع ${formatMoney(project.budget)} لمشروع «${project.title}»؟`)) return;
    run(project._id, () =>
      apiRequest("/payments", { method: "POST", body: { project: project._id, amount: project.budget } }),
      "تم تسجيل الدفعة."
    );
  };

  const paidProjectIds = new Set(payments.map((p) => p.project?._id || p.project));
  const toPay = projects.filter(
    (p) => p.selectedNarrator && ["in-progress", "completed"].includes(p.status) && !paidProjectIds.has(p._id)
  );

  return (
    <>
      <PageHeader eyebrow="FR-A11" title="التسليمات والدفع" subtitle="راجع تسجيلات الراوي، ثم ادفع واستلم الكتاب الصوتي." />

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}
      {message && <p className="form-success nr-page-alert" role="status">{message}</p>}

      <section className="nr-stack">
        <h2>التسليمات</h2>
        {loading ? (
          <div className="nr-card nr-empty-card"><p className="nr-empty">جارٍ التحميل...</p></div>
        ) : deliveries.length === 0 ? (
          <div className="nr-card nr-empty-card">
            <p className="nr-empty">لا توجد تسليمات بعد. تظهر هنا بعد قبول راوٍ وبدء التسجيل.</p>
          </div>
        ) : (
          deliveries.map((delivery) => (
            <article key={delivery._id} className="nr-card">
              <div className="nr-card-head">
                <h3>{delivery.project?.title}</h3>
                <StatusBadge status={DELIVERY_STATUS[delivery.status]} />
              </div>
              <p className="nr-muted">
                الراوي: {delivery.narrator?.fullName} · آخر تحديث {formatRelative(delivery.updatedAt)}
              </p>

              {delivery.recordings.length === 0 ? (
                <p className="nr-empty">لم يرفع الراوي أي تسجيل بعد.</p>
              ) : (
                <table className="nr-table">
                  <thead>
                    <tr><th>الفصل</th><th>الملف</th><th>تاريخ الرفع</th></tr>
                  </thead>
                  <tbody>
                    {[...delivery.recordings].sort((a, b) => a.chapter - b.chapter).map((rec) => (
                      <tr key={rec.chapter}>
                        <td data-label="الفصل">{rec.chapter}</td>
                        <td data-label="الملف">{rec.audioUrl.split("/").pop()}</td>
                        <td data-label="تاريخ الرفع">{formatDate(rec.uploadedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {delivery.authorComment && delivery.status !== "delivered" && (
                <p className="nr-text">ملاحظاتك: {delivery.authorComment}</p>
              )}

              {delivery.status === "delivered" && (
                <div className="nr-form">
                  <label>
                    ملاحظات للراوي (مطلوبة عند طلب تعديلات)
                    <textarea
                      value={comments[delivery._id] || ""}
                      onChange={(e) => setComments({ ...comments, [delivery._id]: e.target.value })}
                      maxLength={1000}
                    />
                  </label>
                  <div className="nr-actions">
                    <button type="button" className="button button-dark" disabled={busyId === delivery._id} onClick={() => review(delivery, "completed")}>
                      اعتماد التسجيلات
                    </button>
                    <button type="button" className="button button-outline" disabled={busyId === delivery._id} onClick={() => review(delivery, "changes-requested")}>
                      طلب تعديلات
                    </button>
                    <button type="button" className="nr-text-button nr-danger" disabled={busyId === delivery._id} onClick={() => review(delivery, "declined")}>
                      رفض
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </section>

      <section className="nr-stack" style={{ marginTop: "2rem" }}>
        <h2>المدفوعات</h2>

        {toPay.length > 0 && (
          <div className="nr-card">
            <h3>مشاريع بانتظار الدفع</h3>
            <ul className="nr-notes">
              {toPay.map((project) => (
                <li key={project._id}>
                  <strong>{project.title} · {formatMoney(project.budget)}</strong>
                  <button type="button" className="button button-dark" disabled={busyId === project._id} onClick={() => pay(project)}>
                    ادفع الآن
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!loading && payments.length === 0 ? (
          <div className="nr-card nr-empty-card"><p className="nr-empty">لا توجد مدفوعات بعد.</p></div>
        ) : (
          <div className="nr-card nr-table-card">
            <table className="nr-table">
              <thead>
                <tr>
                  <th>المشروع</th>
                  <th>الراوي</th>
                  <th>المبلغ</th>
                  <th>عمولة المنصة (15%)</th>
                  <th>يستلم الراوي</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td data-label="المشروع">{p.project?.title}</td>
                    <td data-label="الراوي">{p.narrator?.fullName}</td>
                    <td data-label="المبلغ">{formatMoney(p.amount)}</td>
                    <td data-label="عمولة المنصة">{formatMoney(p.commission)}</td>
                    <td data-label="يستلم الراوي">{formatMoney(p.narratorAmount)}</td>
                    <td data-label="الحالة"><StatusBadge status={PAYMENT_STATUS[p.status] || PAYMENT_STATUS.pending} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export default AuthorDeliveries;
