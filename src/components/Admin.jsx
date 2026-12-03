import React, { useEffect, useMemo, useState } from "react";
import {
  isDemo,
  subscribeRsvps,
  adminLogin,
  adminLogout,
  onAdminAuth,
  clearDemoData,
} from "../firebase.js";
import { config } from "../config.js";

function toCsv(rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["الاسم", "الحضور", "عدد الأفراد", "اللغة", "الوقت"];
  const lines = rows.map((r) =>
    [
      r.name,
      r.attending ? "حاضر" : "معتذر",
      r.guests,
      r.lang,
      new Date(r.createdAtMs).toLocaleString("ar-EG"),
    ]
      .map(esc)
      .join(",")
  );
  // \uFEFF عشان الإكسل يقرأ العربي صح
  return "\uFEFF" + [head.map(esc).join(","), ...lines].join("\n");
}

export default function Admin() {
  const [user, setUser] = useState(isDemo ? { demo: true } : null);
  const [authReady, setAuthReady] = useState(isDemo);
  const [demoOk, setDemoOk] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [rows, setRows] = useState([]);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
  }, []);

  useEffect(() => {
    if (isDemo) return;
    return onAdminAuth((u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  const loggedIn = isDemo ? demoOk : !!user;

  useEffect(() => {
    if (!loggedIn) return;
    return subscribeRsvps(setRows, (e) => {
      console.error(e);
      setLoadErr("مش قادر أقرأ البيانات. اتأكدي إنك مسجلة دخول وإن قواعد Firestore منشورة.");
    });
  }, [loggedIn]);

  // آخر رد لكل اسم (لو حد رد أكتر من مرة)
  const latest = useMemo(() => {
    const map = new Map();
    [...rows]
      .sort((a, b) => a.createdAtMs - b.createdAtMs)
      .forEach((r) => map.set(r.name.trim().toLowerCase(), r));
    return [...map.values()].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [rows]);

  const yes = latest.filter((r) => r.attending);
  const no = latest.filter((r) => !r.attending);
  const people = yes.reduce((s, r) => s + (r.guests || 1), 0);

  const login = async (e) => {
    e.preventDefault();
    setLoginErr("");
    if (isDemo) {
      if (pass === config.demoAdminPassword) setDemoOk(true);
      else setLoginErr("كلمة السر غلط");
      return;
    }
    try {
      await adminLogin(email, pass);
    } catch {
      setLoginErr("الإيميل أو كلمة السر غلط");
    }
  };

  const download = () => {
    const blob = new Blob([toCsv(latest)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rsvps.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!authReady) return <div className="admin"><p>...</p></div>;

  if (!loggedIn) {
    return (
      <div className="admin">
        <form className="admin-card" onSubmit={login}>
          <h2>لوحة المعازيم</h2>
          {isDemo && (
            <p className="demo-note">
              وضع التجربة: كلمة السر الافتراضية هي <b>{config.demoAdminPassword}</b>
            </p>
          )}
          {!isDemo && (
            <input
              className="field"
              type="email"
              placeholder="الإيميل"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
            />
          )}
          <input
            className="field"
            type="password"
            placeholder="كلمة السر"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            dir="ltr"
          />
          {loginErr && <div className="form-err">{loginErr}</div>}
          <button className="btn-solid wide">دخول</button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin">
      <div className="admin-wrap">
        <div className="admin-top">
          <h2>ردود المعازيم</h2>
          <div className="admin-actions">
            <button className="btn-line" onClick={download}>
              تحميل Excel / CSV
            </button>
            {isDemo ? (
              <button
                className="btn-line"
                onClick={() => {
                  if (confirm("مسح بيانات التجربة؟")) clearDemoData();
                }}
              >
                مسح بيانات التجربة
              </button>
            ) : (
              <button className="btn-line" onClick={adminLogout}>
                خروج
              </button>
            )}
          </div>
        </div>

        {isDemo && (
          <p className="demo-note">
            ⚠️ وضع التجربة: البيانات محفوظة في المتصفح ده بس. اربطي Firebase عشان تتجمع بيانات كل
            المعازيم (الخطوات في ملف "اقرأني").
          </p>
        )}
        {loadErr && <div className="form-err">{loadErr}</div>}

        <div className="stats">
          <div><b>{yes.length}</b><span>ردوا بالحضور</span></div>
          <div><b>{people}</b><span>إجمالي الأفراد</span></div>
          <div><b>{no.length}</b><span>معتذرين</span></div>
          <div><b>{latest.length}</b><span>إجمالي الردود</span></div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الحضور</th>
                <th>العدد</th>
                <th>الوقت</th>
              </tr>
            </thead>
            <tbody>
              {latest.length === 0 && (
                <tr><td colSpan="4" className="empty">لسه مفيش ردود</td></tr>
              )}
              {latest.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td className={r.attending ? "ok" : "bad"}>{r.attending ? "حاضر ✓" : "معتذر ✕"}</td>
                  <td>{r.attending ? r.guests : "-"}</td>
                  <td>{new Date(r.createdAtMs).toLocaleString("ar-EG")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
