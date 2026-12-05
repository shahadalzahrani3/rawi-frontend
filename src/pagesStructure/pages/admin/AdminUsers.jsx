import { useState } from "react";
import initialUsers from "../../data/users";

function AdminUsers() {
  const [users, setUsers] = useState(initialUsers);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("الكل");

  function toggleStatus(id) {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "نشط" ? "معلق" : "نشط",
            }
          : user
      )
    );
  }

  function handleFilter() {
    setAppliedSearch(search.trim());
    setAppliedStatus(status);
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.includes(appliedSearch) ||
      user.email.includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "الكل" ||
      user.status === appliedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="page-section">
      <h1>حسابات المستخدمين</h1>

      <input
        className="books-search"
        type="search"
        placeholder="ابحث عن مستخدم بالاسم..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="الكل">كل الحالات</option>
        <option value="نشط">نشط</option>
        <option value="معلق">معلق</option>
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
              <th>الاسم</th>
              <th>الدور</th>
              <th>البريد</th>
              <th>الحالة</th>
              <th>الإجراء</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.role}</td>
                <td>{user.email}</td>
                <td>{user.status}</td>

                <td>
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() => toggleStatus(user.id)}
                  >
                    {user.status === "نشط"
                      ? "تعليق الحساب"
                      : "تفعيل الحساب"}
                  </button>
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
    </section>
  );
}

export default AdminUsers;