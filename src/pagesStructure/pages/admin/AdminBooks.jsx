import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";

function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewingId, setReviewingId] = useState(null);

  async function loadBooks() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/projects?status=pending");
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

  async function reviewBook(id, decision) {
    try {
      setReviewingId(id);
      setError("");

      await apiRequest(`/admin/projects/${id}/review`, {
        method: "PATCH",
        body: {
          decision,
          ...(decision === "rejected" && {
            rejectionReason: "لم يستوفِ المشروع متطلبات النشر.",
          }),
        },
      });

      // Once reviewed, it is no longer pending.
      setBooks((currentBooks) =>
        currentBooks.filter((book) => book._id !== id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <section className="page-section">
      <h1>اعتماد إعلانات الكتب</h1>

      <div className="dashboard-grid">
        <article className="dashboard-card">
          <h2>بانتظار المراجعة</h2>
          <p>{books.length}</p>
        </article>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>جاري تحميل الكتب...</p>
      ) : books.length === 0 ? (
        <p>لا توجد كتب بانتظار المراجعة.</p>
      ) : (
        <div className="books-table-wrap">
          <table className="books-table">
            <thead>
              <tr>
                <th>الكتاب</th>
                <th>المؤلف</th>
                <th>تاريخ الإرسال</th>
                <th>النوع</th>
                <th>الميزانية</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>

                  <td>
                    {book.author?.fullName || "غير معروف"}
                  </td>

                  <td>
                    {book.createdAt
                      ? new Date(book.createdAt).toLocaleDateString("ar-SA")
                      : "—"}
                  </td>

                  <td>{book.genre || "—"}</td>

                  <td>
                    {book.budget != null
                      ? `${book.budget} ر.س`
                      : "—"}
                  </td>

                  <td>بانتظار المراجعة</td>

                  <td>
                    <button
                      className="button"
                      type="button"
                      disabled={reviewingId === book._id}
                      onClick={() =>
                        reviewBook(book._id, "approved")
                      }
                    >
                      اعتماد
                    </button>

                    <button
                      className="button button-secondary"
                      type="button"
                      disabled={reviewingId === book._id}
                      onClick={() =>
                        reviewBook(book._id, "rejected")
                      }
                    >
                      رفض
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminBooks;