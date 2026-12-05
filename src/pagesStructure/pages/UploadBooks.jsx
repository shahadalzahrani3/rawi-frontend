import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GENRES } from "../data/narratorData";
import { createProject, getProject, updateProject } from "../../api/projects";

const EMPTY_BOOK = { title: "", genre: GENRES[0], description: "", budget: "" };

function BookForm({ editId }) {
  const navigate = useNavigate();
  const [book, setBook] = useState(EMPTY_BOOK);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(Boolean(editId));

  useEffect(() => {
    if (!editId) return;

    getProject(editId)
      .then(({ project }) => {
        const { title, genre, description, budget } = project;
        setBook({ title, genre, description, budget });
        setPending(false);
      })
      .catch((err) => setError(err.message));
  }, [editId]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setBook((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!book.title.trim() || !book.description.trim() || Number(book.budget) < 1) {
      setError("يرجى تعبئة جميع الحقول، والميزانية رقم موجب.");
      return;
    }

    setPending(true);
    const data = { ...book, budget: Number(book.budget) };

    try {
      if (editId) await updateProject(editId, data);
      else await createProject(data);
      navigate("/books");
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  };

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <h1>{editId ? "تعديل الكتاب" : "إضافة كتاب"}</h1>
      <input name="title" value={book.title} onChange={updateField}
        placeholder="اسم الكتاب" aria-label="اسم الكتاب" maxLength={200} required />
      <select name="genre" value={book.genre} onChange={updateField} aria-label="التصنيف">
        {GENRES.map((genre) => (
          <option key={genre}>{genre}</option>
        ))}
      </select>
      <textarea name="description" value={book.description} onChange={updateField}
        placeholder="وصف الكتاب" aria-label="وصف الكتاب" maxLength={3000} required />
      <input name="budget" type="number" min="1" value={book.budget} onChange={updateField}
        placeholder="الميزانية (ر.س)" aria-label="الميزانية" required />
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={pending}>
        {editId ? "حفظ التعديلات" : "حفظ كمسودة"}
      </button>
    </form>
  );
}

function UploadBooks() {
  const [params] = useSearchParams();
  const editId = params.get("edit");

  // The key gives a fresh form when switching between add and edit
  return <BookForm key={editId || "new"} editId={editId} />;
}

export default UploadBooks;