// What the People pages share
import { API, authHeaders } from "@/components/Admin/course/adminUi";

export const call = async (path, method = "GET", body) => {
  let res;
  try {
    res = await fetch(`${API}${path}`, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
  } catch {
    throw new Error("The server could not be reached. Try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || "Something went wrong. Try again.");
  return data.data;
};

// "student" in the database is everyone without a staff role; who bought a course shows as a student
export const ROLES = { student: "User / Student", mentor: "Mentor", trainingManager: "Training manager", admin: "Admin", superAdmin: "Super admin", parent: "Parent" };
export const STATUSES = { active: "Active", pending: "Pending", blocked: "Blocked" };
export const STATUS_LOOK = { active: "bg-emerald-50 text-emerald-700", pending: "bg-amber-50 text-amber-700", blocked: "bg-rose-50 text-rose-700" };

export const nameOf = (p) => `${p.firstName || ""} ${p.lastName || ""}`.trim() || "No name";
export const dayOf = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const taka = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// Who is signed in, as the login saved it
export const me = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};
// An admin cannot touch a super admin; the server checks the same
export const mayChange = (person) => me().role === "superAdmin" || (me().role === "admin" && person.role !== "superAdmin");
