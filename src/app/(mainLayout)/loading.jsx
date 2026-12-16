// Shown the moment a link is clicked, while the next page is on its way, so a click never looks
// frozen. Next.js also downloads this ahead of time with each link, which makes it appear instantly.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex min-h-[60vh] items-center justify-center">
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#41bfb8]/25 border-t-[#41bfb8]" />
    </div>
  );
}
