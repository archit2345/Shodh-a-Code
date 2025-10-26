import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Code2,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { Contest } from "@/types/contest";

type ContestStatus = "live" | "upcoming" | "past";

export default function HomePage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ContestStatus>("live");

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests`
      );
      const data = await response.json();

      if (Array.isArray(data)) {
        setContests(data);
      } else {
        console.error("API returned non-array data:", data);
        setContests([]);
      }
    } catch (error) {
      console.error("Error fetching contests:", error);
      setContests([]);
    } finally {
      setLoading(false);
    }
  };

  const categorizedContests = useMemo(() => {
    const now = new Date();
    const live: Contest[] = [];
    const upcoming: Contest[] = [];
    const past: Contest[] = [];

    contests.forEach((contest) => {
      const start = new Date(contest.startTime);
      const end = new Date(contest.endTime);

      if (now >= start && now <= end) {
        live.push(contest);
      } else if (now < start) {
        upcoming.push(contest);
      } else {
        past.push(contest);
      }
    });

    const sortByDate = (list: Contest[]) =>
      [...list].sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );

    return {
      live: sortByDate(live),
      upcoming: sortByDate(upcoming),
      past: sortByDate(past),
    };
  }, [contests]);

  useEffect(() => {
    if (loading) return;

    if (categorizedContests.live.length > 0) {
      setActiveTab("live");
    } else if (categorizedContests.upcoming.length > 0) {
      setActiveTab("upcoming");
    } else {
      setActiveTab("past");
    }
  }, [loading, categorizedContests]);

  const summary = useMemo(() => {
    const totalParticipants = contests.reduce((sum, contest) => {
      const participants =
        contest._count?.participations ??
        (Array.isArray(contest.participations)
          ? contest.participations.length
          : 0);

      return sum + participants;
    }, 0);

    const totalProblems = contests.reduce(
      (sum, contest) => sum + (contest.problems?.length ?? 0),
      0
    );

    return {
      totalContests: contests.length,
      liveContests: categorizedContests.live.length,
      upcomingContests: categorizedContests.upcoming.length,
      archivedContests: categorizedContests.past.length,
      totalParticipants,
      totalProblems,
    };
  }, [contests, categorizedContests]);

  const filteredContests = useMemo(() => {
    if (activeTab === "live") return categorizedContests.live;
    if (activeTab === "upcoming") return categorizedContests.upcoming;
    return categorizedContests.past;
  }, [activeTab, categorizedContests]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <>
      <Head>
        <title>Shodh-a-Code • Global Arena</title>
        <meta
          name="description"
          content="Host and compete in coding challenges with real-time judging, leaderboards, and a premium contest workspace."
        />
      </Head>

      <div className="min-h-screen bg-black text-zinc-100">
        {/* Ambient gradients */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        >
          <div className="absolute -top-24 left-1/2 h-72 w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-br from-indigo-600/30 via-fuchsia-500/25 to-cyan-400/25 blur-3xl" />
        </div>

        {/* NAVBAR */}
        <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-black/60 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500" />
              <div className="leading-tight">
                <div className="text-base font-bold">Shodh-a-Code</div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-400">
                  Global Arena
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-6 text-sm md:flex">
              <Link className="text-zinc-300 hover:text-white" href="/contests">
                Contests
              </Link>
              <Link
                className="text-zinc-300 hover:text-white"
                href="/create-contest"
              >
                Host
              </Link>
              <a
                className="text-zinc-300 hover:text-white"
                href="https://github.com/your-username/shodh-a-code"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </nav>

            <Link
              href="/create-contest"
              className="hidden rounded-xl border border-zinc-700/60 bg-zinc-900/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-zinc-200 hover:opacity-90 md:inline-flex"
            >
              Launch Round
            </Link>
          </div>
        </header>

        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className="pill">🔥 Elite Contests Daily</span>
                  <span className="pill">⚡ Live Arena</span>
                  <span className="pill">🛡️ Fair Play</span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                  Compete, Collaborate, and Climb the global coding ranks.
                </h1>
                <p className="mt-4 text-zinc-300">
                  Join live championships, challenge curated problem sets, and
                  watch your rating evolve in real time.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href="#spotlight" className="btn-solid">
                    Enter Spotlight Contest
                  </Link>
                  <Link href="/create-contest" className="btn-soft">
                    Host a Round
                  </Link>
                </div>

                {/* Quick stats */}
                <div className="mt-8 grid w-full gap-4 sm:grid-cols-3">
                  <StatPill
                    label="Live contests"
                    value={`${summary.liveContests || 0}+`}
                  />
                  <StatPill label="Avg. API latency" value="<200ms" />
                  <StatPill label="Judge sandboxes" value="Dockerized" />
                </div>
              </div>

              {/* Feature highlights (optional) */}
              <div className="grid w-full max-w-lg gap-4">
                <FeatureCard
                  title="Contest Control Center"
                  subtitle="Admins"
                  description="Preview schedules, timers, inventory, and infra health with role-aware controls."
                  icon={<Layers className="h-5 w-5 text-sky-300" />}
                />
                <FeatureCard
                  title="Contestant Workspace"
                  subtitle="Contestants"
                  description="Monaco editor, fast submissions, and live polling keep participants in flow."
                  icon={<Code2 className="h-5 w-5 text-emerald-300" />}
                />
                <FeatureCard
                  title="Live Leaderboard"
                  subtitle="All users"
                  description="Responsive scoreboard with automatic refresh and personal highlights."
                  icon={<BarChart3 className="h-5 w-5 text-indigo-300" />}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SPOTLIGHT */}
        <section id="spotlight" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card grid gap-6 md:grid-cols-[1.2fr_.8fr]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm text-zinc-400">
                  Flagship challenge of the moment
                </div>
                <span className="pill">Live</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold">Spotlight Contest</h2>
              <p className="mt-1 text-zinc-300">
                Top picks by our setters with real-time leaderboards.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-300">
                <span className="rounded-lg border border-zinc-800 bg-black/40 px-3 py-1.5">
                  Starts soon
                </span>
                <span className="rounded-lg border border-zinc-800 bg-black/40 px-3 py-1.5">
                  Curated problems
                </span>
              </div>
              <div className="mt-6">
                <Link
                  href="/contests"
                  className="rounded-xl bg-white px-4 py-2 font-semibold text-black hover:opacity-90"
                >
                  Enter Arena →
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5">
              <div className="text-sm font-semibold text-zinc-300">
                Rules & Format
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-400">
                <li>ICPC scoring with penalties</li>
                <li>Live leaderboard & plagiarism checks</li>
                <li>Hidden test cases</li>
                <li>Supports C++17 / Python 3 / Java 17</li>
              </ul>
            </div>
          </div>
        </section>

        {/* DIRECTORY / LIST */}
        <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
          <section className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)]">
            {/* Sidebar summary + filter */}
            <div className="space-y-6 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-indigo-300">
                  Contest directory
                </p>
                <h2 className="text-3xl font-bold text-white">
                  Explore active arenas
                </h2>
                <p className="text-sm text-zinc-400">
                  Browse live, upcoming, and archived contests. Join rounds
                  directly or spin up your own series with curated problems.
                </p>
              </div>

              <div className="grid gap-3">
                <SummaryStat
                  icon={<Flame className="h-4 w-4 text-orange-300" />}
                  label="Live contests"
                  value={summary.liveContests}
                />
                <SummaryStat
                  icon={<CalendarDays className="h-4 w-4 text-sky-300" />}
                  label="Upcoming contests"
                  value={summary.upcomingContests}
                />
                <SummaryStat
                  icon={<Users className="h-4 w-4 text-emerald-300" />}
                  label="Registered participants"
                  value={summary.totalParticipants}
                />
                <SummaryStat
                  icon={<Trophy className="h-4 w-4 text-indigo-300" />}
                  label="Problems published"
                  value={summary.totalProblems}
                />
              </div>

              {/* Filter tabs */}
              <div className="rounded-full border border-zinc-800 bg-zinc-950 p-1 text-xs font-semibold uppercase tracking-widest text-zinc-300">
                <div className="grid grid-cols-3 overflow-hidden rounded-full border border-zinc-800">
                  {(["live", "upcoming", "past"] as ContestStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setActiveTab(status)}
                        className={`px-4 py-2 transition ${
                          activeTab === status
                            ? "bg-indigo-500 text-black shadow-[0_10px_30px_-15px_rgba(99,102,241,0.6)]"
                            : "text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {status === "past"
                          ? "Archive"
                          : status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Contest list */}
            <div className="space-y-4">
              {loading ? (
                <div className="grid gap-4">
                  {[...Array(4)].map((_, index) => (
                    <div
                      key={index}
                      className="h-32 animate-pulse rounded-2xl bg-zinc-900/60"
                    />
                  ))}
                </div>
              ) : filteredContests.length > 0 ? (
                <div className="space-y-4">
                  {filteredContests.map((contest) => (
                    <ContestCard
                      key={contest.id}
                      contest={contest}
                      tag={activeTab}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/60 p-12 text-center">
                  <ShieldCheck className="mx-auto h-10 w-10 text-zinc-500" />
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    No contests in this lane yet
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Spin up a new round to populate this section or switch the
                    filter to explore other stages.
                  </p>
                  <div className="mt-6 flex justify-center gap-3">
                    <Link
                      href="/create-contest"
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      Create contest
                    </Link>
                    <button
                      type="button"
                      onClick={() => setActiveTab("live")}
                      className="btn-soft"
                    >
                      View live
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="border-t border-zinc-800 bg-black/60 py-8 text-xs text-zinc-500">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              © {new Date().getFullYear()} Shodh-a-Code — crafted for
              competitive programmers.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/create-contest" className="text-zinc-300 hover:text-white">
                Host a round
              </Link>
              <Link href="/" className="text-zinc-300 hover:text-white">
                Documentation
              </Link>
              <a
                href="https://github.com/your-username/shodh-a-code"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-300 hover:text-white"
              >
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

/* ---------- UI Sub-components (unchanged API) ---------- */

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 px-5 py-4 text-left shadow-[0_16px_45px_-35px_rgba(99,102,241,0.5)]">
      <p className="text-xs uppercase tracking-[0.4em] text-zinc-400">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

function FeatureCard({
  title,
  subtitle,
  description,
  icon,
}: {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 px-6 py-5 shadow-[0_20px_45px_-40px_rgba(99,102,241,0.45)] backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-full border border-zinc-800 bg-zinc-900 p-2">
          {icon}
        </div>
        <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.4em] text-zinc-300">
          {subtitle}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
    </div>
  );
}

function SummaryStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
      <div className="flex items-center gap-3 text-sm font-medium text-zinc-300">
        <div className="rounded-full border border-zinc-800 bg-zinc-900 p-2">
          {icon}
        </div>
        {label}
      </div>
      <span className="text-lg font-semibold text-white">{value}</span>
    </div>
  );
}

function ContestCard({
  contest,
  tag,
  formatDate,
}: {
  contest: Contest;
  tag: ContestStatus;
  formatDate: (date: string) => string;
}) {
  const participants =
    contest._count?.participations ??
    (Array.isArray(contest.participations)
      ? contest.participations.length
      : 0);

  const problems = contest.problems?.length ?? 0;

  const statusChip =
    tag === "live"
      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50"
      : tag === "upcoming"
      ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/40"
      : "bg-zinc-600/20 text-zinc-200 border border-zinc-400/40";

  return (
    <Link
      href={`/contest/${contest.id}`}
      className="group block overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 transition-all duration-200 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:shadow-[0_35px_80px_-50px_rgba(99,102,241,0.6)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.4em] ${statusChip}`}
            >
              {tag === "past" ? "Archive" : tag}
            </span>
            <span className="text-xs text-zinc-400">
              Starts {formatDate(contest.startTime)}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-semibold text-white transition group-hover:text-indigo-300">
            {contest.title}
          </h3>
          <p className="mt-2 max-w-xl text-sm text-zinc-400 line-clamp-3">
            {contest.description ??
              "Sharpen your algorithms, compete with global developers, and climb the leaderboard."}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3 text-sm text-zinc-300">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
            <Zap className="h-4 w-4 text-indigo-300" />
            {problems} problems
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
            <Users className="h-4 w-4 text-emerald-300" />
            {participants} participants
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-indigo-200">
        <span className="inline-flex items-center gap-2 font-semibold">
          View contest
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>

        <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs uppercase tracking-[0.25em] text-zinc-300">
          {formatDate(contest.endTime)}
        </span>
      </div>
    </Link>
  );
}
