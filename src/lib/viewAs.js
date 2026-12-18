// A super admin looking at a mentor's or a student's panel. Their own login waits inside the saved user
// (`viewedBy`), so logging out or in anywhere clears it too.
import { call } from "@/components/Admin/people/people";

const saved = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

export const homeOf = (role) => (["superAdmin", "admin"].includes(role) ? "/dashboard/admin" : role === "trainingManager" ? "/dashboard/training-manager" : role === "mentor" ? "/dashboard/mentor" : "/dashboard/user");

// Opens the panel of the mentor with this account id; without an id, that of a student
export const startView = async (id) => {
  const own = { token: localStorage.getItem("token"), user: saved() };
  const { token, user } = await call("/user/people/view-as", "POST", { id });
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify({ ...user, viewedBy: own }));
  window.location.href = homeOf(user.role);
};

// Puts the super admin's own login back; false when nobody's panel is open
export const endView = () => {
  const own = saved().viewedBy;
  if (!own?.token) return false;
  localStorage.setItem("token", own.token);
  localStorage.setItem("user", JSON.stringify(own.user));
  return true;
};
