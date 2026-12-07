import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatRelative } from "../utils/narratorHelpers";
import { AUDITION_STATUS } from "../utils/authorHelpers";

const TABS = ["all", "pending", "accepted", "rejected"];

// Shows a narrator's voice samples (GET /voice-samples/narrator/:id), FR-A7
function NarratorSamples({ narratorId }) {
  const [samples, setSamples] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/voice-samples/narrator/${narratorId}`)
      .then((data) => setSamples(data.samples))
      .catch((err) => setError(err.message));
  }, [narratorId]);

  if (error) return <p className="form-error">{error}</p>;
  if (!samples) return <p className="nr-muted">جارٍ تحميل العينات...</p>;
  if (samples.length === 0) return <p className="nr-muted">لا توجد عينات صوتية لهذا الراوي.</p>;

  return (
    <ul className="nr-notes">
      {samples.map((sample) => (
        <li key={sample._id}>
          <strong>{sample.title} {sample.primary && "· رئيسية"}</strong>
          <span>{sample.audioUrl.split("/").pop()} · رُفعت في {formatDate(sample.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}

function Auditions() {
  const [auditions, setAuditions] = useState([]);
  const [tab, setTab] = useState("all");
  const [projectFilter, setProjectFilter] = useState("");
  const [openSamples, setOpenSamples] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // GET /auditions/received: auditions sent to the author's projects
  const load = useCallback(async () => {
    try {
      const data = await apiRequest("/auditions/received");
      setAuditions(data.auditions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // PATCH /auditions/:id/status. Accepting selects the narrator, starts the project
  // and rejects the other pending auditions on the server, so we reload the list.
  const review = async (audition, status) => {
    if (status === "accepted" &&
      !window.confirm(`قبول ${audition.narrator?.fullName || "الراوي"}؟ سيتم اختياره لمشروع «${audition.project?.title}» ورفض بقية التجارب.`)) {
      return;
    }
    setBusyId(audition._id);
    setError("");
    try {
      await apiRequest(`/auditions/${audition._id}/status`, { method: "PATCH", body: { status } });
      setMessage(status === "accepted" ? "تم قبول الراوي وبدأ المشروع." : "تم رفض التجربة.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const projects = [...new Map(auditions.map((a) => [a.project?._id, a.project?.title])).entries()];
  const inProject = auditions.filter((a) => !projectFilter || a.project?._id === projectFilter);
  const count = (key) => (key === "all" ? inProject.length : inProject.filter((a) => a.status === key).length);
  const shown = inProject.filter((a) => tab === "all" || a.status === tab);

  return (
    <>
      <PageHeader eyebrow="FR-A8 · FR-A9 · FR-A10" title="تجارب الأداء" subtitle="استمع للرواة، قارن بينهم، واختر صوت كتابك." />

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}
      {message && <p className="form-success nr-page-alert" role="status">{message}</p>}

      <div className="nr-card nr-filters">
        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} aria-label="المشروع">
          <option value="">كل المشاريع</option>
          {projects.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </div>

      <div className="nr-tabs nr-page-tabs" role="tablist">
        {TABS.map((key) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {key === "all" ? "الكل" : AUDITION_STATUS[key].label} ({count(key)})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="nr-card nr-empty-card"><p className="nr-empty">جارٍ تحميل التجارب...</p></div>
      ) : shown.length === 0 ? (
        <div className="nr-card nr-empty-card">
          <p className="nr-empty">لا توجد تجارب أداء هنا بعد. تظهر التجارب بعد اعتماد كتابك من الإدارة.</p>
          <Link className="button button-dark" to="/books">مشاريعي</Link>
        </div>
      ) : (
        <ul className="nr-list">
          {shown.map((audition) => (
            <li key={audition._id} className="nr-card nr-sample">
              <div className="nr-sample-info">
                <StatusBadge status={AUDITION_STATUS[audition.status]} />
                <h3>{audition.narrator?.fullName || "راوٍ"}</h3>
                <p className="nr-muted">
                  {audition.project?.title} · أُرسلت {formatRelative(audition.createdAt)} · {audition.audioUrl.split("/").pop()}
                </p>
                {audition.note && <p className="nr-text">«{audition.note}»</p>}
              </div>

              <div className="nr-sample-actions">
                <button
                  type="button"
                  className="nr-text-button"
                  onClick={() => setOpenSamples(openSamples === audition._id ? null : audition._id)}
                  aria-expanded={openSamples === audition._id}
                >
                  {openSamples === audition._id ? "إخفاء العينات" : "عينات الراوي"}
                </button>
                {audition.status === "pending" && (
                  <>
                    <button type="button" className="button button-dark" disabled={busyId === audition._id} onClick={() => review(audition, "accepted")}>
                      قبول
                    </button>
                    <button type="button" className="button button-outline" disabled={busyId === audition._id} onClick={() => review(audition, "rejected")}>
                      رفض
                    </button>
                  </>
                )}
              </div>

              {openSamples === audition._id && audition.narrator?._id && (
                <div style={{ width: "100%" }}>
                  <NarratorSamples narratorId={audition.narrator._id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Auditions;
