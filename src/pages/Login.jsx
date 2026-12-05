import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";
import { apiRequest } from "../utils/api";

// Arabic message for each error the server can return
function loginErrorMessage(err) {
  const accountStatus = err.details?.accountStatus;

  if (accountStatus === "suspended") {
    return "هذا الحساب موقوف. يرجى التواصل مع الدعم.";
  }

  if (accountStatus === "deactivated") {
    return "هذا الحساب معطّل. يرجى التواصل مع الدعم.";
  }

  if (accountStatus === "inactive") {
    return "الحساب لم يُفعّل بعد. يرجى تفعيل الحساب.";
  }

  if (err.status === 429) {
    return "تم إيقاف المحاولات مؤقتاً. حاول بعد قليل.";
  }

  if (err.status === 401) {
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  }

  return "تعذر الاتصال بالخادم. حاول مرة أخرى.";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(
    localStorage.getItem("rawiRememberEmail") || ""
  );

  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setPending(true);

    try {
      const { user, token } = await apiRequest("/auth/login", {
        method: "POST",
        body: { email: email.trim(), password }
      });

      // Logout removes this item, so the token is removed with it
      sessionStorage.setItem(
        "rawiDemoUser",
        JSON.stringify({
          name: user.fullName,
          email: user.email,
          role: user.role,
          token
        })
      );
      sessionStorage.setItem("rawiToken", token);
      if (remember) {
        localStorage.setItem(
          "rawiRememberEmail",
          user.email
        );
      } else {
        localStorage.removeItem("rawiRememberEmail");
      }

      navigate(`/${user.role}/dashboard`);

    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="auth-layout" dir="rtl">

      {/* Right Side - Welcome */}
      <aside className="auth-side">

        <div className="auth-side-brand">
          راوي
        </div>

        <div>
          <h2>مرحباً بعودتك</h2>

          <p>
            أكمل مشروعك، تابع تجارب الأداء،
            أو اكتشف فرصتك التالية.
          </p>
        </div>

      </aside>

      {/* Left Side - Login Form */}
      <section className="auth-content">

        <div className="auth-form-wrap">

          <span className="eyebrow">
            تسجيل الدخول
          </span>

          <h1>أهلاً بك في راوي</h1>

          <p className="form-intro">
            سجّل الدخول للمتابعة
          </p>

          {location.state?.message && (
            <p className="form-success" role="status">
              {location.state.message}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <label htmlFor="login-email">
              البريد الإلكتروني
            </label>

            <input
              id="login-email"
              type="email"
              dir="ltr"
              placeholder="sara@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
            />

            {/* Password */}
            <label htmlFor="login-password">
              كلمة المرور
            </label>

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />

            {/* Show Password */}
            <label className="check-label">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) =>
                  setShowPassword(e.target.checked)
                }
              />

              إظهار كلمة المرور
            </label>

            {/* Remember Me */}
            <div className="auth-options">

              <label className="check-label">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) =>
                    setRemember(e.target.checked)
                  }
                />

                تذكرني
              </label>

              <Link to="/forgot-password">
                نسيت كلمة المرور؟
              </Link>

            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="button button-dark button-full"
              disabled={pending}
            >
              {pending
                ? "جارٍ التحقق..."
                : "تسجيل الدخول"}
            </button>

          </form>

          {/* Narrator Registration */}
          <Link
            to="/register?role=narrator"
            className="button button-outline button-full secondary-auth"
          >
            انضم كراوٍ
          </Link>

          {/* Activation Link */}
          <Link to="/activate" className="form-link">
            تفعيل الحساب
          </Link>

          {/* Register Link */}
          <p className="form-bottom">
            ليس لديك حساب؟{" "}
            <Link to="/register">
              إنشاء حساب
            </Link>
          </p>

        </div>

      </section>

    </main>
  );
}

export default Login;