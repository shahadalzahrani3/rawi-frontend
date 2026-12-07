import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteProject, getMyProjects, submitProject } from "../../api/projects";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatMoney } from "../utils/narratorHelpers";
import { PROJECT_STATUS } from "../utils/authorHelpers";

const TABS = ["all", "draft", "pending", "approved", "in-progress", "completed", "rejected"];

function MyBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // GET /projects/mine
  useEffect(() => {
    getMyProjects()
      .then(({ projects }) => setBooks(projects))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // PATCH /projects/:id/submit -> the admin reviews it
  const handleSubmitBook = async (id) => {
    setError("");
    try {
      const { project } = await submitProject(id);
      setBooks((list) => list.map((book) => (book._id === id ? project : book)));
      setMessage("تم إرسال الكتاب لمراجعة الإدارة.");
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE /projects/:id
  const handleDelete = async (id) => {
    if (!window.confirm("هل تريد حذف هذا الكتاب؟")) return;
    setError("");
    try {
      await deleteProject(id);
      setBooks((list) => list.filter((book) => book._id !== id));
      setMessage("تم حذف الكتاب.");
    } catch (err) {
      setError(err.message);
    }
  };

  const count = (key) => (key === "all" ? books.length : books.filter((b) => b.status === key).length);
  const term = search.trim().toLowerCase();
  const shown = books.filter(
    (book) =>
      (tab === "all" || book.status === tab) &&
      (!term || book.title.toLowerCase().includes(term) || book.genre.toLowerCase().includes(term))
  );

  return (
    <>
      <PageHeader eyebrow="FR-A3" title="مشاريعي" subtitle="كل كتبك وحالة كل منها.">
        <Link className="button button-dark" to="/upload">إضافة كتاب</Link>
      </PageHeader>

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}
      {message && <p className="form-success nr-page-alert" role="status">{message}</p>}

      <div className="nr-card nr-filters" role="search">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ابحث بعنوان الكتاب أو التصنيف..."
          aria-label="ابحث عن كتاب"
        />
      </div>

      <div className="nr-tabs nr-page-tabs" role="tablist">
        {TABS.map((key) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {key === "all" ? "الكل" : PROJECT_STATUS[key].label} ({count(key)})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="nr-card nr-empty-card"><p className="nr-empty">جارٍ التحميل...</p></div>
      ) : shown.length === 0 ? (
        <div className="nr-card nr-empty-card">
          <p className="nr-empty">لا توجد كتب في هذا التصنيف.</p>
          <Link className="button button-dark" to="/upload">إضافة كتاب</Link>
        </div>
      ) : (
        <div className="nr-card nr-table-card">
          <table className="nr-table">
            <thead>
              <tr>
                <th>اسم الكتاب</th>
                <th>التصنيف</th>
                <th>الميزانية</th>
                <th>الحالة</th>
                <th>آخر تحديث</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((book) => (
                <tr key={book._id}>
                  <td data-label="اسم الكتاب">
                    {book.title}
                    {book.status === "rejected" && book.rejectionReason && (
                      <small className="nr-muted" style={{ display: "block" }}>سبب الرفض: {book.rejectionReason}</small>
                    )}
                  </td>
                  <td data-label="التصنيف">{book.genre}</td>
                  <td data-label="الميزانية">{formatMoney(book.budget)}</td>
                  <td data-label="الحالة"><StatusBadge status={PROJECT_STATUS[book.status]} /></td>
                  <td data-label="آخر تحديث">{formatDate(book.updatedAt)}</td>
                  <td data-label="الإجراء">
                    <div className="nr-sample-actions">
                      {["draft", "pending", "rejected"].includes(book.status) && (
                        <Link className="nr-text-link" to={`/upload?edit=${book._id}`}>تعديل</Link>
                      )}
                      {["draft", "rejected"].includes(book.status) && (
                        <button className="nr-text-button" type="button" onClick={() => handleSubmitBook(book._id)}>إرسال للمراجعة</button>
                      )}
                      {["approved", "in-progress"].includes(book.status) && (
                        <Link className="nr-text-link" to="/auditions">التجارب ←</Link>
                      )}
                      {!["in-progress", "completed"].includes(book.status) && (
                        <button className="nr-text-button nr-danger" type="button" onClick={() => handleDelete(book._id)}>حذف</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default MyBooks;
