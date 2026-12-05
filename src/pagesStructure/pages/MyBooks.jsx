import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteProject, getMyProjects, submitProject } from "../../api/projects";

const STATUS_LABELS = {
  draft: "مسودة",
  pending: "بانتظار المراجعة",
  approved: "معتمد",
  rejected: "مرفوض",
  "in-progress": "قيد التنفيذ",
  completed: "مكتمل",
};

function MyBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProjects()
      .then(({ projects }) => setBooks(projects))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmitBook = async (id) => {
    setError("");
    try {
      const { project } = await submitProject(id);
      setBooks((list) => list.map((book) => (book._id === id ? project : book)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل تريد حذف هذا الكتاب؟")) return;
    setError("");
    try {
      await deleteProject(id);
      setBooks((list) => list.filter((book) => book._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredBooks = books.filter((book) => book.title.includes(search));

  return (
    <section className="page-section">
      <h1>مشاريعي</h1>
      <input className="books-search" type="search" value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="ابحث عن كتاب" aria-label="ابحث عن كتاب" />

      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <p>جارٍ التحميل...</p>}
      {!loading && !error && filteredBooks.length === 0 && <p>لا توجد كتب.</p>}

      <div className="books-table-wrap">
        <table className="books-table">
          <thead>
            <tr>
              <th>اسم الكتاب</th>
              <th>التصنيف</th>
              <th>الحالة</th>
              <th>آخر تحديث</th>
              <th>الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((book) => (
              <tr key={book._id}>
                <td>{book.title}</td>
                <td>{book.genre}</td>
                <td>{STATUS_LABELS[book.status]}</td>
                <td>{new Date(book.updatedAt).toLocaleDateString("en-GB")}</td>
                <td>
                  {["draft", "pending", "rejected"].includes(book.status) && (
                    <Link className="button button-secondary" to={`/upload?edit=${book._id}`}>تعديل</Link>
                  )}
                  {["draft", "rejected"].includes(book.status) && (
                    <button className="button" type="button" onClick={() => handleSubmitBook(book._id)}>إرسال</button>
                  )}
                  {!["in-progress", "completed"].includes(book.status) && (
                    <button className="button button-secondary" type="button" onClick={() => handleDelete(book._id)}>حذف</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default MyBooks;