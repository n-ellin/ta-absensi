import { FadeArc } from "../Spinner/fade-arc";

const PageLoader = () => {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <FadeArc className="size-15 text-[#282333]" />
    </div>
  );
};

export const PageSkeleton = () => {
  return (
    <div className="p-4 space-y-4 animate-pulse" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-8 w-48 rounded-md bg-[#e8e3e8]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-xl bg-[#e8e3e8]" />
        <div className="h-24 rounded-xl bg-[#e8e3e8]" />
        <div className="h-24 rounded-xl bg-[#e8e3e8]" />
      </div>
      <div className="space-y-3 rounded-xl border border-[#e8e3e8] p-4">
        <div className="h-5 w-1/3 rounded bg-[#e8e3e8]" />
        <div className="h-10 w-full rounded bg-[#e8e3e8]" />
        <div className="h-10 w-full rounded bg-[#e8e3e8]" />
        <div className="h-10 w-5/6 rounded bg-[#e8e3e8]" />
      </div>
    </div>
  );
};

export default PageLoader;
