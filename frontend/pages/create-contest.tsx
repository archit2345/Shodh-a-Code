import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, Trophy } from "lucide-react";

export default function CreateContest() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    tagline: "",
    overview: "",
    startTime: "",
    endTime: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const contestData = {
        title: formData.title,
        description: [formData.tagline, formData.overview]
          .filter(Boolean)
          .join("\n\n"),
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(contestData),
        }
      );

      if (response.ok) {
        const contest = await response.json();
        router.push(`/contest/${contest.id}`);
      } else {
        setError("We couldn’t create the contest. Please review details and try again.");
      }
    } catch (err) {
      console.error("Error creating contest:", err);
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <>
      <Head>
        <title>Create Contest - Shodh-a-Code</title>
        <meta name="description" content="Create a new coding contest" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="link-orange inline-flex items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Arena
            </Link>
            <p className="text-sm uppercase tracking-[0.3em] text-emerald-200/80">
              Host a Round
            </p>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-2xl backdrop-blur">
            <div className="pointer-events-none absolute -top-32 -right-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />

            <div className="relative space-y-6">
              <div className="inline-flex items-center gap-3 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
                <Trophy className="h-4 w-4" />
                Launch a new challenge
              </div>
              <h1 className="text-4xl font-black text-white sm:text-5xl">
                Create your own coding contest
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                Define the arena, schedule rounds, and invite fellow programmers. Once published, your contest will
                appear across the platform highlighting new challenges for the community.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative mt-10 space-y-8 rounded-2xl border border-white/10 bg-slate-900/70 p-8 shadow-inner"
            >
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="title"
                    className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400"
                  >
                    Contest Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    required
                    placeholder="e.g. Shodh Grand Prix"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                    value={formData.title}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="tagline"
                    className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400"
                  >
                    Tagline
                  </label>
                  <input
                    type="text"
                    id="tagline"
                    name="tagline"
                    placeholder="Describe the spirit of this round"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                    value={formData.tagline}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="details"
                  className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400"
                >
                  Contest Overview
                </label>
                <textarea
                  id="overview"
                  name="overview"
                  rows={5}
                  placeholder="Outline the contest format, scoring, and any special rules for participants."
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  value={formData.overview}
                  onChange={handleChange}
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="startTime"
                    className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400"
                  >
                    Start Time
                  </label>
                  <input
                    type="datetime-local"
                    id="startTime"
                    name="startTime"
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                    value={formData.startTime}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="endTime"
                    className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400"
                  >
                    End Time
                  </label>
                  <input
                    type="datetime-local"
                    id="endTime"
                    name="endTime"
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                    value={formData.endTime}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-400">
                  All contests are visible instantly once published. You can add
                  problems and configure scoring after creation.
                </p>
                <div className="flex gap-3">
                  <Link
                    href="/"
                    className="btn btn-secondary border-white/20 bg-transparent px-5 text-white hover:border-emerald-400/40 hover:text-emerald-200"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex items-center gap-2 bg-emerald-500 px-5 text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-500/60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Publish Contest
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </main>

        <footer className="border-t border-white/10 bg-slate-950/80 py-8 text-xs text-slate-500">
          <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>Need ideas? Browse active contests for inspiration.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-emerald-200 transition hover:text-emerald-100"
            >
              Explore arena
              <ArrowLeft className="h-3 w-3 rotate-180" />
            </Link>
          </div>
        </footer>
      </div>
    </>
  );
}
