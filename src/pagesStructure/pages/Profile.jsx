import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import PageHeader from "../components/PageHeader";
import { formatDate } from "../utils/narratorHelpers";

const storageKey = "rawi.authorProfile";

function readExtra() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "null") || {};
  } catch {
    return {};
  }
}

function Profile() {
  const [account, setAccount] = useState(null);
  const [extra, setExtra] = useState(() => ({ city: "", bio: "", ...readExtra() }));
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // GET /auth/me: name, email, phone and role come from the account in the database
  useEffect(() => {
    apiRequest("/auth/me")
      .then((data) => setAccount(data.user))
      .catch((err) => setError(err.message));
  }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setExtra((previous) => ({ ...previous, [name]: value }));
    setMessage("");
  };

  // City and bio are kept on this device for now (there is no profile update route yet)
  const handleSubmit = (event) => {
    event.preventDefault();
    try {
      localStorage.setItem(storageKey, JSON.stringify(extra));
      setMessage("تم حفظ التغييرات.");
    } catch {
      setError("تعذر الحفظ. حاول مرة أخرى.");
    }
  };

  const name = account?.fullName || "";

  return (
    <>
      <PageHeader eyebrow="حساب مؤلف · FR-A2" title="الملف الشخصي">
        <button className="button button-dark" type="submit" form="author-profile">حفظ التغييرات</button>
      </PageHeader>

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}
      {message && <p className="form-success nr-page-alert" role="status">{message}</p>}

      <div className="nr-profile-grid">
        <aside className="nr-card nr-avatar-card">
          <div className="nr-avatar-lg" aria-hidden="true">{name.trim().charAt(0) || "؟"}</div>
          <strong>{name || "—"}</strong>
          <span className="nr-muted">مؤلف</span>
          {account?.createdAt && <small className="nr-muted">عضو منذ {formatDate(account.createdAt)}</small>}
        </aside>

        <form id="author-profile" className="nr-card nr-form" onSubmit={handleSubmit} noValidate>
          <div className="nr-form-row">
            <label>
              الاسم الكامل
              <input value={name} readOnly />
            </label>
            <label>
              البريد الإلكتروني
              <input type="email" dir="ltr" value={account?.email || ""} readOnly />
            </label>
          </div>
          <div className="nr-form-row">
            <label>
              رقم الجوال
              <input type="tel" dir="ltr" value={account?.phone || ""} readOnly />
            </label>
            <label>
              المدينة
              <input name="city" value={extra.city} onChange={update} />
            </label>
          </div>
          <label>
            نبذة عن الكاتب
            <textarea name="bio" value={extra.bio} onChange={update} maxLength={1000} placeholder="عرّف الرواة بأسلوبك وكتبك..." />
          </label>
          <small className="nr-muted">الاسم والبريد والجوال من حسابك المسجل.</small>
        </form>
      </div>
    </>
  );
}

export default Profile;
