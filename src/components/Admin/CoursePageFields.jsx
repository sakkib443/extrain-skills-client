"use client";

import { useFieldArray } from "react-hook-form";
import { FiTrash2 } from "react-icons/fi";
import { z } from "zod";

// Validation for the fields below. Spread into the add and edit course schemas.
export const coursePageSchema = {
  offerPrice: z.string().optional(),
  tagline: z.string().optional(),
  previewVideo: z
    .string()
    .optional()
    .refine((url) => !url || /(?:youtu\.be\/|v=|embed\/|shorts\/)[\w-]{11}/.test(url), "Paste a YouTube video link"),
  roadmap: z
    .array(z.object({ title: z.string().min(1, "Step title is required"), text: z.string().min(1, "Step details are required") }))
    .optional(),
};

// What the top of the public course page shows: sub heading, video and the step by step process
const CoursePageFields = ({ register, control, errors, inputClass, labelClass }) => {
  const steps = useFieldArray({ control, name: "roadmap" });

  return (
    <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="border-b pb-2 text-xs font-black uppercase text-[#41bfb8]">Course Page (optional)</h2>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>Sub Heading</label>
          <input {...register("tagline")} className={inputClass} placeholder="One line shown under the course name" />
        </div>
        <div>
          <label className={labelClass}>Video Link (YouTube)</label>
          <input {...register("previewVideo")} className={inputClass} placeholder="https://www.youtube.com/watch?v=..." />
          {errors.previewVideo && <p className="mt-1 text-xs text-red-500">{errors.previewVideo.message}</p>}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className={labelClass}>Process Steps</span>
          <button type="button" onClick={() => steps.append({ title: "", text: "" })} className="text-xs font-bold text-[#EA580C] hover:underline">
            + Add Step
          </button>
        </div>
        <div className="space-y-2">
          {steps.fields.map((field, i) => (
            <div key={field.id}>
              <div className="flex flex-col gap-2 md:flex-row">
                <input {...register(`roadmap.${i}.title`)} className={`${inputClass} md:w-1/3`} placeholder={`Step ${i + 1} title`} />
                <input {...register(`roadmap.${i}.text`)} className={inputClass} placeholder="What the student does in this step" />
                <button type="button" onClick={() => steps.remove(i)} aria-label={`Remove step ${i + 1}`} className="p-2 text-red-400">
                  <FiTrash2 />
                </button>
              </div>
              {errors.roadmap?.[i] && <p className="mt-1 text-xs text-red-500">Fill in both the title and the details</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CoursePageFields;
