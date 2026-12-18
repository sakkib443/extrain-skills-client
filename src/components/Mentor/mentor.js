"use client";

import { useEffect, useState } from "react";
import { call } from "@/components/Admin/people/people";

// The batch's state by its dates: the saved one is only set when the batch is made
export const stateOf = (b, now = Date.now()) => {
  if (b.status === "completed" || now >= Date.parse(b.endDate) + 86400000) return "completed";
  return now < Date.parse(b.startDate) ? "upcoming" : "active";
};
const ORDER = { active: 0, upcoming: 1, completed: 2 };
export const batchIdOf = (enrollment) => enrollment.batchId?._id || enrollment.batchId;

// The batches the signed-in mentor teaches (running ones first) and the students in them
export const useTeaching = () => {
  const [state, setState] = useState({ loading: true, error: "", batches: [], students: [] });
  useEffect(() => {
    Promise.all([call("/batches/my-batches"), call("/enrollments/mentor-students")]).then(
      ([batches, students]) => setState({
        loading: false, error: "", students: students.filter((e) => e.studentId),
        batches: batches.map((b) => ({ ...b, status: stateOf(b), students: students.filter((e) => e.studentId && batchIdOf(e) === b._id).length })).sort((a, b) => ORDER[a.status] - ORDER[b.status]),
      }),
      (e) => setState((s) => ({ ...s, loading: false, error: e.message })),
    );
  }, []);
  return state;
};
