import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DIALECTS, GENRES, VOICE_STYLES } from "../data/narratorData";
import { createProject, getProject, updateProject } from "../../api/projects";
import PageHeader from "../components/PageHeader";
import { GENDERS } from "../utils/authorHelpers";

const EMPTY_BOOK = {
  title: "",
  genre: GENRES[0],
  description: "",
  budget: "",
  chapters: "",
  estimatedHours: "",
  deadline: "",
  dialect: DIALECTS[0],
  voiceStyle: VOICE_STYLES[0],
  gender: "any",
  passage: "",
  instructions: ""
};

// Turns a project from the API into form values (dates as yyyy-mm-dd, numbers as text)
function toForm(project) {
  const form = { ...EMPTY_BOOK };
  for (const key of Object.keys(EMPTY_BOOK)) {
    if (project[key] !== undefined && project[key] !== null) form[key] = String(project[key]);
  }
  if (project.deadline) form.deadline = project.deadline.slice(0, 10);
  return form;
}

// Only sends filled fields, and numbers as numbers
function toBody(book) {
  const body = {};
  for (const [key, value] of Object.entries(book)) {
    const text = String(value).trim();
    if (text === "") continue;
    body[key] = ["budget", "chapters", "estimatedHours"].includes(key) ? Number(text) : text;
  }
  return body;
}

function validate(book) {
  const errors = {};
  if (!book.title.trim()) errors.title = "اسم الكتاب مطلوب.";
  if (book.description.trim().length < 10) errors.description = "اكتب وصفاً من 10 أحرف على الأقل.";
  if (!(Number(book.budget) >= 1)) errors.budget = "الميزانية رقم موجب.";
  if (book.chapters && !(Number(book.chapters) >= 1)) errors.chapters = "عدد الفصول رقم موجب.";
  if (book.deadline && new Date(book.deadline) <= new Date()) errors.deadline = "الموعد يجب أن يكون في المستقبل.";
  if (book.passage.trim().length < 20) errors.passage = "أضف نص تجربة أداء من 20 حرفاً على الأقل.";
  return errors;
}

function BookForm({ editId }) {
  const navigate = useNavigate();
  const [book, setBook] = useState(EMPTY_BOOK);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(Boolean(editId));

  // GET /projects/:id when editing
  useEffect(() => {
    if (!editId) return;
    getProject(editId)
      .then(({ project }) => {
        setBook(toForm(project));
        setPending(false);
      })
      .catch((err) => setError(err.message));
  }, [editId]);

  const update = (event) => {
    const { name, value } = event.target;
    setBook((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setError("");
  };

  // POST /projects (new, saved as draft) or PUT /projects/:id (edit)
  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(book);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setError("يرجى تصحيح الحقول المحددة.");
      return;
    }

    setPending(true);
    try {
      if (editId) await updateProject(editId, toBody(book));
      else await createProject(toBody(book));
      navigate("/books");
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  };

  const fieldError = (name) => errors[name] && <span className="nr-field-error">{errors[name]}</span>;

  return (
    <>
      <Link className="nr-back" to="/books">→ العودة لمشاريعي</Link>

      <PageHeader
        eyebrow="FR-A3 · FR-A4 · FR-A5"
        title={editId ? "تعديل الكتاب" : "إضافة كتاب"}
        subtitle="يُحفظ الكتاب كمسودة، ثم ترسله لمراجعة الإدارة من صفحة مشاريعي."
      >
        <button className="button button-dark" type="submit" form="book-form" disabled={pending}>
          {pending ? "جارٍ الحفظ..." : editId ? "حفظ التعديلات" : "حفظ كمسودة"}
        </button>
      </PageHeader>

      {error && <p className="form-error nr-page-alert" role="alert">{error}</p>}

      <form id="book-form" className="nr-stack" onSubmit={handleSubmit} noValidate>
        <section className="nr-card nr-form">
          <h2>معلومات الكتاب</h2>
          <label>
            اسم الكتاب *
            <input name="title" value={book.title} onChange={update} maxLength={200} aria-invalid={Boolean(errors.title)} />
            {fieldError("title")}
          </label>
          <label>
            وصف الكتاب *
            <textarea name="description" value={book.description} onChange={update} maxLength={3000} aria-invalid={Boolean(errors.description)} />
            {fieldError("description")}
          </label>
          <div className="nr-form-row">
            <label>
              التصنيف *
              <select name="genre" value={book.genre} onChange={update}>
                {GENRES.map((genre) => <option key={genre}>{genre}</option>)}
              </select>
            </label>
            <label>
              الميزانية (ر.س) *
              <input name="budget" type="number" min="1" value={book.budget} onChange={update} aria-invalid={Boolean(errors.budget)} />
              {fieldError("budget")}
            </label>
          </div>
          <div className="nr-form-row">
            <label>
              عدد الفصول
              <input name="chapters" type="number" min="1" value={book.chapters} onChange={update} aria-invalid={Boolean(errors.chapters)} />
              {fieldError("chapters")}
            </label>
            <label>
              المدة المتوقعة (ساعات)
              <input name="estimatedHours" type="number" min="0" value={book.estimatedHours} onChange={update} />
            </label>
          </div>
          <label>
            آخر موعد للتسليم
            <input name="deadline" type="date" value={book.deadline} onChange={update} aria-invalid={Boolean(errors.deadline)} />
            {fieldError("deadline")}
          </label>
        </section>

        <section className="nr-card nr-form">
          <h2>متطلبات السرد</h2>
          <div className="nr-form-row">
            <label>
              اللهجة
              <select name="dialect" value={book.dialect} onChange={update}>
                {DIALECTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label>
              الأسلوب الصوتي
              <select name="voiceStyle" value={book.voiceStyle} onChange={update}>
                {VOICE_STYLES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <label>
            صوت الراوي
            <select name="gender" value={book.gender} onChange={update}>
              {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </label>
        </section>

        <section className="nr-card nr-form">
          <h2>نص تجربة الأداء</h2>
          <label>
            المقطع الذي يقرؤه الرواة *
            <textarea name="passage" value={book.passage} onChange={update} maxLength={2000} aria-invalid={Boolean(errors.passage)} />
            <small className="nr-muted">{book.passage.trim().length} / 2000</small>
            {fieldError("passage")}
          </label>
          <label>
            تعليمات للراوي
            <textarea name="instructions" value={book.instructions} onChange={update} maxLength={2000} placeholder="مثال: نبرة هادئة، المدة من دقيقة إلى ثلاث دقائق." />
          </label>
        </section>
      </form>
    </>
  );
}

function UploadBooks() {
  const [params] = useSearchParams();
  const editId = params.get("edit");

  // The key gives a fresh form when switching between add and edit
  return <BookForm key={editId || "new"} editId={editId} />;
}

export default UploadBooks;
