import { ImageResponse } from "next/og";
import { fetchCourse } from "@/lib/courseServer";

const BENGALI = /[\u0980-\u09FF]/;

// A 1200x630 share picture for a course whose own picture is a vector (SVG) file, which Facebook and WhatsApp cannot show.
// The built-in font has no Bangla letters, so a Bangla title is left off rather than drawn as empty boxes.
export async function GET(_request, { params }) {
  const { slug } = await params;
  const course = await fetchCourse(slug);
  const title = course?.title && !BENGALI.test(course.title) ? course.title : "";
  const kind = String(course?.type || "").toLowerCase() === "recorded" ? "Recorded course" : "Live online course";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #0b3a38 0%, #0b7f79 100%)", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700, letterSpacing: 1 }}>
          <div style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: "#EA580C", marginRight: 16 }} />
          Extrain Skills
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {title ? <div style={{ display: "flex", fontSize: title.length > 42 ? 68 : 84, fontWeight: 800, lineHeight: 1.1 }}>{title}</div> : null}
          {title ? (
            <div style={{ display: "flex", marginTop: 28, fontSize: 36, color: "#a7e3df" }}>{kind}</div>
          ) : (
            <div style={{ display: "flex", fontSize: 84, fontWeight: 800 }}>Learn Today, Lead Tomorrow</div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a7e3df" }}>extrainskills.com</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } }
  );
}
