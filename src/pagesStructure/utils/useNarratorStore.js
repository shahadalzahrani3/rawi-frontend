import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client";
import { createInitialState, findProject as findDemoProject } from "../data/narratorData";
import { newId } from "./narratorHelpers";

// Audio files are not stored on the server yet (only their link is saved),
// so the files picked in this session are kept in memory to play them back.
const audioUrls = new Map();

export function getAudioUrl(id) {
  return audioUrls.get(id) || "";
}

// ---------- turning API data into the shape the narrator pages use ----------

const GENDER_LABELS = { male: "ذكر", female: "أنثى", any: "أي" };
const NOT_SET = "غير محدد";

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function fileNameFrom(url) {
  return (url || "").split("/").pop() || "audio.mp3";
}

function toProject(p) {
  return {
    id: p._id,
    title: p.title,
    author: p.author?.fullName || "",
    genre: p.genre,
    dialect: p.dialect || NOT_SET,
    voiceStyle: p.voiceStyle || NOT_SET,
    gender: GENDER_LABELS[p.gender] || "أي",
    chapters: p.chapters ?? "—",
    hours: p.estimatedHours ?? "—",
    fee: p.budget,
    deadline: p.deadline || "",
    postedAt: p.createdAt,
    approved: p.status === "approved",
    open: p.status === "approved" && p.visible,
    description: p.description,
    passage: p.passage || "لم يضف المؤلف نص تجربة الأداء بعد.",
    instructions: p.instructions || "لا توجد تعليمات إضافية."
  };
}

function toAudition(a) {
  return {
    id: a._id,
    projectId: a.project?._id || a.project,
    projectTitle: a.project?.title || "",
    fileName: fileNameFrom(a.audioUrl),
    note: a.note || "",
    submittedAt: a.createdAt,
    updatedAt: a.updatedAt,
    status: capitalize(a.status) // pending -> Pending, used by AUDITION_STATUS
  };
}

function toSample(s, size = 0) {
  return {
    id: s._id,
    title: s.title,
    fileName: fileNameFrom(s.audioUrl),
    size,
    uploadedAt: s.createdAt,
    primary: s.primary
  };
}

function toPayment(p) {
  return {
    id: p._id,
    projectTitle: p.project?.title || "",
    amount: p.amount,
    commission: p.commission,
    net: p.narratorAmount,
    status: p.status,
    paidAt: p.paidAt
  };
}

// ---------- local-only data (profile, assignments, notifications) ----------
// These are not connected to the API yet, so they stay in localStorage per account.

function storageKey(email) {
  return `rawiNarrator:v2:${email}`;
}

function loadLocalState(session) {
  const initial = createInitialState(session);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(session.email)) || "null");
    if (saved && saved.profile) return { ...initial, ...saved };
  } catch {
    // ignore broken data
  }
  return initial;
}

export function useNarratorStore(session) {
  const { name, email } = session;

  const [state, setState] = useState(() => ({
    ...loadLocalState(session),
    // these four come from the back-end
    projects: [],
    auditions: [],
    samples: [],
    payments: [],
    loading: true,
    loadError: ""
  }));

  // Save only the local parts
  useEffect(() => {
    const { profile, assignments, notifications } = state;
    try {
      localStorage.setItem(storageKey(email), JSON.stringify({ profile, assignments, notifications }));
    } catch {
      // storage full or blocked
    }
  }, [state, email]);

  // Load the narrator's real data from the API
  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, loadError: "" }));
    try {
      const [projectsData, auditionsData, samplesData, paymentsData] = await Promise.all([
        apiRequest("/projects"),
        apiRequest("/auditions/mine"),
        apiRequest("/voice-samples/mine"),
        apiRequest("/payments/mine")
      ]);

      setState((prev) => ({
        ...prev,
        projects: projectsData.projects.map(toProject),
        auditions: auditionsData.auditions.map(toAudition),
        samples: samplesData.samples.map((s) => toSample(s)),
        payments: paymentsData.payments.map(toPayment),
        loading: false
      }));
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, loadError: error.message }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Looks in the real projects first, then in the demo projects used by My Projects
  const findProject = useCallback(
    (id) => state.projects.find((p) => p.id === id) || findDemoProject(id),
    [state.projects]
  );

  const actions = useMemo(() => {
    const addNotification = (prev, title, text) => [
      { id: newId("n"), title, text, at: new Date().toISOString() },
      ...prev.notifications
    ];

    return {
      saveProfile(profile) {
        setState((prev) => ({ ...prev, profile }));
      },

      // POST /voice-samples. Only the file's link is saved on the server for now.
      async addSample(title, file, isFirst) {
        const data = await apiRequest("/voice-samples", {
          method: "POST",
          body: { title, audioUrl: `/uploads/samples/${file.name}`, primary: isFirst }
        });
        audioUrls.set(data.sample._id, URL.createObjectURL(file));
        setState((prev) => ({ ...prev, samples: [toSample(data.sample, file.size), ...prev.samples] }));
      },

      // There is no API route to change the main sample yet, so this only changes the view
      setPrimarySample(id) {
        setState((prev) => ({
          ...prev,
          samples: prev.samples.map((sample) => ({ ...sample, primary: sample.id === id }))
        }));
      },

      // DELETE /voice-samples/:id
      async removeSample(id) {
        await apiRequest(`/voice-samples/${id}`, { method: "DELETE" });
        const url = audioUrls.get(id);
        if (url) URL.revokeObjectURL(url);
        audioUrls.delete(id);
        setState((prev) => ({ ...prev, samples: prev.samples.filter((sample) => sample.id !== id) }));
      },

      // POST /auditions
      async submitAudition(project, file, note) {
        const data = await apiRequest("/auditions", {
          method: "POST",
          body: { project: project.id, audioUrl: `/uploads/auditions/${file.name}`, note }
        });
        audioUrls.set(data.audition._id, URL.createObjectURL(file));

        const audition = { ...toAudition(data.audition), projectTitle: project.title };
        setState((prev) => ({
          ...prev,
          auditions: [audition, ...prev.auditions],
          notifications: addNotification(prev, "تم إرسال تجربة أداء", `أرسلت تجربتك لمشروع «${project.title}».`)
        }));
      },

      // ---- My Projects (still demo data) ----
      uploadRecordings(projectId, files) {
        const project = findDemoProject(projectId);
        const uploadedAt = new Date().toISOString();

        const recordings = files.map((file) => {
          const id = newId("r");
          audioUrls.set(id, URL.createObjectURL(file));
          return { id, fileName: file.name, size: file.size, uploadedAt };
        });

        setState((prev) => ({
          ...prev,
          assignments: prev.assignments.map((item) =>
            item.projectId === projectId
              ? { ...item, status: "delivered", progress: 100, authorComment: "", recordings: [...item.recordings, ...recordings] }
              : item
          ),
          notifications: addNotification(prev, "تم رفع تسجيل", `سُلّمت تسجيلات «${project.title}» للمؤلف للمراجعة.`)
        }));
      },

      declineProject(projectId) {
        const project = findDemoProject(projectId);
        setState((prev) => ({
          ...prev,
          assignments: prev.assignments.map((item) =>
            item.projectId === projectId ? { ...item, status: "declined" } : item
          ),
          notifications: addNotification(prev, "تم الاعتذار عن مشروع", `أُعيد فتح «${project.title}» للتجارب وتم إبلاغ المؤلف.`)
        }));
      },

      clearNotifications() {
        setState((prev) => ({ ...prev, notifications: [] }));
      },

      resetDemo() {
        const { profile, assignments, notifications } = createInitialState({ name, email });
        setState((prev) => ({ ...prev, profile, assignments, notifications }));
      }
    };
  }, [name, email]);

  return { state, findProject, reload, ...actions };
}

// extra notes on the narrator store:
// projects, auditions, voice samples and payments come from the back-end API;
// profile, My Projects (assignments) and notifications are still saved in the browser.