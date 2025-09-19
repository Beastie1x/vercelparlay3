import ParlayBuilder from '@/components/ParlayBuilder';

export default function Home() {
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold">Parlay Builder — Mock Mode</h1>
        <p className="text-neutral-400 mt-1 text-sm">
          Works instantly with realistic mock odds and payout tables. Add real API keys later in /admin.
        </p>
      </div>
      <ParlayBuilder />
    </main>
  );
}
