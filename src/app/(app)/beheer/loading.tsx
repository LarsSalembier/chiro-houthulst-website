/** Shown inside the beheer shell while a page loads: the header's shape, no spinner. */
export default function BeheerLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Bezig met laden"
      className="animate-pulse pt-10"
    >
      <div className="bg-ink/[0.07] h-10 w-56 rounded-lg" />
      <div className="bg-ink/[0.05] mt-4 h-5 w-full max-w-md rounded" />
      <div className="bg-ink/[0.04] mt-10 h-64 w-full rounded-2xl" />
    </div>
  );
}
