import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/auth/me");
        setUser(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return (
      <section className="page-section">
        <h1>الملف الشخصي</h1>
        <p>جاري تحميل الملف الشخصي...</p>
      </section>
    );
  }

  return (
    <section className="page-section">
      <h1>الملف الشخصي</h1>

      {error && <p className="form-error">{error}</p>}

      {user && (
        <div className="admin-profile-layout">
          <article className="admin-profile-card">
            <div className="profile-avatar">
              {user.fullName?.charAt(0) || "A"}
            </div>

            <h2>{user.fullName}</h2>
            <p>مسؤول</p>
          </article>

          <div className="admin-profile-form">
            <label>الاسم الكامل</label>
            <input
              type="text"
              value={user.fullName || ""}
              readOnly
            />

            <label>البريد الإلكتروني</label>
            <input
              type="email"
              value={user.email || ""}
              readOnly
            />

            <label>رقم الجوال</label>
            <input
              type="text"
              value={user.phone || ""}
              readOnly
            />

            {user.city && (
              <>
                <label>المدينة</label>
                <input
                  type="text"
                  value={user.city}
                  readOnly
                />
              </>
            )}

            {user.bio && (
              <>
                <label>نبذة تعريفية</label>
                <textarea value={user.bio} readOnly />
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminProfile;