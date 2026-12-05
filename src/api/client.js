const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const MESSAGES = {
  400: "يرجى التحقق من البيانات المدخلة.",
  401: "يرجى تسجيل الدخول من جديد.",
  403: "ليس لديك صلاحية لهذا الإجراء.",
  404: "العنصر غير موجود.",
  409: "لا يمكن تنفيذ الإجراء في الحالة الحالية.",
};

export async function apiRequest(path, { method = "GET", body } = {}) {
  const token = sessionStorage.getItem("rawiToken");
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("تعذر الاتصال بالخادم.");
  }

  if (response.status === 204) return null;

  const result = await response.json().catch(() => null);

  if (!response.ok || !result) {
    console.error("API error:", response.status, result);
    throw new Error(MESSAGES[response.status] || "حدث خطأ، حاول مرة أخرى.");
  }

  return result.data;
}