import { useState } from "react";
import initialNarrators from "../data/narrators";
const STATUS_LABELS = {
  Pending: "قيد المراجعة",
  Accepted: "مقبولة",
  Rejected: "مرفوضة",
};

function formatYears(years) {
  if (years === 1) return "سنة واحدة";
  if (years === 2) return "سنتان";
  if (years >= 3 && years <= 10) return `${years} سنوات`;
  return `${years} سنة`;
}

function Auditions() {
  const [applications, setApplications] = useState(initialNarrators);

  const acceptAudition = (id) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id ? { ...app, status: "Accepted" } : app
      )
    );
  };

  const rejectAudition = (id) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id ? { ...app, status: "Rejected" } : app
      )
    );
  };

  return (
    <section className="page-section">
      <h1>تجارب الأداء</h1>

      <div className="audition-list">
        {applications.map((narrator) => (
          <article className="audition-card" key={narrator.id}>
            <h3>{narrator.name}</h3>
            <p>{narrator.language}</p>
            <p>{formatYears(narrator.experience)}</p>
            <p>الحالة: {STATUS_LABELS[narrator.status]}</p>

            <div className="audition-sample">
              <h4>نموذج صوتي</h4>
              {narrator.sampleAudio ? (
                <audio
                  controls
                  preload="none"
                  src={narrator.sampleAudio}
                  aria-label={`نموذج صوتي لـ ${narrator.name}`}
                >
                  متصفحك لا يدعم تشغيل الصوت.
                </audio>
              ) : (
                <p>لا يوجد نموذج صوتي بعد</p>
              )}
            </div>

            <div className="audition-actions">
              <button
                className="button"
                type="button"
                onClick={() => acceptAudition(narrator.id)}
              >
                قبول
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => rejectAudition(narrator.id)}
              >
                رفض
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Auditions;
