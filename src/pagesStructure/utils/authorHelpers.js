// Labels and colours shared by the author pages (same tones as the narrator badges)

export const PROJECT_STATUS = {
  draft: { label: "مسودة", tone: "muted" },
  pending: { label: "بانتظار موافقة الإدارة", tone: "pending" },
  approved: { label: "معتمد · مفتوح للتجارب", tone: "success" },
  rejected: { label: "مرفوض", tone: "danger" },
  "in-progress": { label: "قيد التسجيل", tone: "info" },
  completed: { label: "مكتمل", tone: "success" }
};

export const AUDITION_STATUS = {
  pending: { label: "قيد المراجعة", tone: "pending" },
  accepted: { label: "مقبولة", tone: "success" },
  rejected: { label: "غير مختارة", tone: "danger" }
};

export const DELIVERY_STATUS = {
  "in-progress": { label: "التسجيل جارٍ", tone: "info" },
  delivered: { label: "بانتظار مراجعتك", tone: "pending" },
  "changes-requested": { label: "طلبت تعديلات", tone: "pending" },
  completed: { label: "مكتمل", tone: "success" },
  declined: { label: "مرفوض", tone: "muted" }
};

export const PAYMENT_STATUS = {
  pending: { label: "قيد المعالجة", tone: "pending" },
  paid: { label: "تم الدفع", tone: "success" },
  refunded: { label: "مسترد", tone: "muted" }
};

export const GENDERS = [
  { value: "any", label: "أي" },
  { value: "female", label: "أنثى" },
  { value: "male", label: "ذكر" }
];
