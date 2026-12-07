import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminBookVisibility() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadBooks() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/projects");
      setBooks(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  async function toggleVisibility(book) {
    try {
      setUpdatingId(book._id);
      setError("");

      const data = await apiRequest(
        `/admin/projects/${book._id}/visibility`,
        {
          method: "PATCH",
          body: { visible: !book.visible },
        }
      );

      setBooks((currentBooks) =>
        currentBooks.map((currentBook) =>
          currentBook._id === book._id
            ? data.project
            : currentBook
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

  function approvalLabel(bookStatus) {
    if (bookStatus === "approved") return "معتمد";
    if (bookStatus === "pending") return "بانتظار المراجعة";
    if (bookStatus === "rejected") return "مرفوض";
    if (bookStatus === "draft") return "مسودة";
    if (bookStatus === "in-progress") return "قيد التنفيذ";
    if (bookStatus === "completed") return "مكتمل";
    return bookStatus;
  }

  const filteredBooks = books.filter((book) => {
    const title = book.title || "";
    const author = book.author?.fullName || "";

    const matchesSearch =
      title.toLowerCase().includes(appliedSearch) ||
      author.toLowerCase().includes(appliedSearch);

    const matchesStatus =
      appliedStatus === "all" ||
      (appliedStatus === "visible" && book.visible) ||
      (appliedStatus === "hidden" && !book.visible);

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="page-section">
      <h1>ظهور إعلانات الكتب</h1>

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
        <option value="all">كل الحالات</option>
        <option value="visible">ظاهر</option>
        <option value="hidden">مخفي</option>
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
        <p>جاري تحميل الكتب...</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>الكتاب</th>
                <th>المؤلف</th>
                <th>حالة الاعتماد</th>
                <th>الظهور</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {filteredBooks.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>

                  <td>
                    {book.author?.fullName || "غير معروف"}
                  </td>

                  <td>{approvalLabel(book.status)}</td>

                  <td>{book.visible ? "ظاهر" : "مخفي"}</td>

                  <td>
                    <button
                      className="button button-secondary"
                      type="button"
                      disabled={updatingId === book._id}
                      onClick={() => toggleVisibility(book)}
                    >
                      {book.visible
                        ? "إخفاء الإعلان"
                        : "إظهار الإعلان"}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBooks.length === 0 && (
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

export default AdminBookVisibility;