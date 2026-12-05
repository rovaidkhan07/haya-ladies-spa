export default function Stub({ title, phase, children }: { title: string; phase: string; children?: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-3xl mb-4">{title}</h1>
      <div className="bg-blush/50 border border-rose/40 rounded-2xl p-5 text-sm mb-6">
        This module is a <strong>stub in Phase 1</strong> and will be completed in {phase}. The data
        model and API foundations for it already exist in the database schema.
      </div>
      {children}
    </div>
  );
}
