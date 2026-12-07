import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/users");
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function toggleStatus(user) {
    const newStatus =
      user.status === "active" ? "suspended" : "active";

    try {
      setUpdatingId(user._id);
      setError("");

      const data = await apiRequest(
        `/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          body: { status: newStatus },
        }
      );

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser._id === user._id
            ? data.user
            : currentUser
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleFilter() {
    setAppliedSearch(search.trim().toLowerCase());
    setAppliedStatus(status);
  }

  const filteredUsers = users.filter((user) => {
    const name = user.fullName || "";
    const email = user.email || "";

    const matchesSearch =
      name.toLowerCase().includes(appliedSearch) ||
      email.toLowerCase().includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "all" ||
      user.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  function roleLabel(role) {
    if (role === "author") return "مؤلف";
    if (role === "narrator") return "راوي";
    if (role === "admin") return "مدير";
    return role;
  }

  function statusLabel(userStatus) {
    if (userStatus === "active") return "نشط";
    if (userStatus === "suspended") return "معلق";
    if (userStatus === "inactive") return "غير مفعل";
    if (userStatus === "deactivated") return "معطل";
    return userStatus;
  }

  return (
    <section className="page-section">
      <h1>حسابات المستخدمين</h1>

      <input
        className="books-search"
        type="search"
        placeholder="ابحث عن مستخدم بالاسم أو البريد..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="all">كل الحالات</option>
        <option value="active">نشط</option>
        <option value="suspended">معلق</option>
        <option value="inactive">غير مفعل</option>
        <option value="deactivated">معطل</option>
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
        <p>جاري تحميل المستخدمين...</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الدور</th>
                <th>البريد</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>{user.fullName}</td>
                  <td>{roleLabel(user.role)}</td>
                  <td>{user.email}</td>
                  <td>{statusLabel(user.status)}</td>

                  <td>
                    {user.role === "admin" ? (
                      <span>—</span>
                    ) : (
                      <button
                        className="button button-secondary"
                        type="button"
                        disabled={updatingId === user._id}
                        onClick={() => toggleStatus(user)}
                      >
                        {user.status === "active"
                          ? "تعليق الحساب"
                          : "تفعيل الحساب"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5">
                    لا توجد نتائج مطابقة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminUsers;