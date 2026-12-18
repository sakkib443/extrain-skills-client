import { fetchCourse } from "@/lib/courseServer";

// The browser tab names the course being bought; checkout pages stay out of search results
export async function generateMetadata({ params }) {
  const { courseid } = await params;
  const course = await fetchCourse(courseid);
  return { title: course ? `Checkout: ${course.title} | Extrain Skills` : "Checkout | Extrain Skills", robots: { index: false, follow: false } };
}

export default function CheckoutLayout({ children }) {
  return children;
}
