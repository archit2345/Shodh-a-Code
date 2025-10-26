import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Clock,
  Code2,
  Flame,
  Loader2,
  Plus,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Contest, Problem, User } from "@/types/contest";

type JoinMode = "login" | "register";

const EMPTY_PROBLEM = {
  title: "",
  description: "",
  difficulty: "Easy",
  timeLimit: 2000,
  memoryLimit: 128,
  testCases: [{ input: "", expectedOutput: "" }],
};

export default function ContestDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [contest, setContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [joinMode, setJoinMode] = useState<JoinMode>("login");
  const [username, setUsername] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAddProblem, setShowAddProblem] = useState(false);
  const [problemForm, setProblemForm] = useState(EMPTY_PROBLEM);
  const [addingProblem, setAddingProblem] = useState(false);

  useEffect(() => {
    if (id) {
      fetchContest();
    }
  }, [id]);

  const fetchContest = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests/${id}`
      );
      const data = await response.json();
      setContest(data);
    } catch (error) {
      console.error("Error fetching contest:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinContest = async () => {
    if (!username.trim() || !contest || joinMode === "register") return;
    setJoining(true);
    try {
      const userResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: username.trim() }),
        }
      );
      const user = await userResponse.json();
      setCurrentUser(user);

      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contests/${contest.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });

      setUsername("");
      fetchContest();
    } catch (error) {
      console.error("Error joining contest:", error);
    } finally {
      setJoining(false);
    }
  };

  const handleAddProblem = async () => {
    if (
      !contest ||
      !problemForm.title.trim() ||
      !problemForm.description.trim()
    ) {
      return;
    }

    setAddingProblem(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests/${contest.id}/problems`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(problemForm),
        }
      );

      if (response.ok) {
        setProblemForm(EMPTY_PROBLEM);
        setShowAddProblem(false);
        fetchContest();
      } else {
        console.error("Failed to add problem");
      }
    } catch (error) {
      console.error("Error adding problem:", error);
    } finally {
      setAddingProblem(false);
    }
  };

  const isParticipant = useMemo(() => {
    if (!contest) return false;
    const participants =
      contest.participations ??
      (contest as Contest & { participations?: { user: User }[] }).participations;

    return participants?.some((p) => p.user.id === currentUser?.id) ?? false;
  }, [contest, currentUser]);

  const statusMeta = useMemo(() => {
    if (!contest) return null;
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (now < start) {
      return {
        label: "Upcoming",
        chip: "bg-sky-500/20 text-sky-200 border border-sky-400/40",
      };
    }
    if (now > end) {
      return {
        label: "Completed",
        chip: "bg-slate-500/20 text-slate-200 border border-slate-400/40",
      };
    }
    return {
      label: "Live Now",
      chip: "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50",
    };
  }, [contest]);

  const problemTone = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40";
      case "Medium":
        return "bg-amber-500/20 text-amber-200 border border-amber-400/40";
      case "Hard":
        return "bg-rose-500/20 text-rose-200 border border-rose-400/40";
      default:
        return "bg-slate-500/20 text-slate-200 border border-slate-400/40";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040713] text-slate-100">
        <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040713] text-slate-100">
        <div className="rounded-3xl border border-white/10 bg-[#080e1b] px-10 py-12 text-center shadow-[0_20px_80px_-45px_rgba(56,189,248,0.55)]">
          <h1 className="text-2xl font-semibold text-white">
            Contest not found
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            The contest you are looking for may have been archived or removed.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const participantsCount =
    contest._count?.participations ??
    (Array.isArray(contest.participations)
      ? contest.participations.length
      : 0);
  const problemsCount = contest.problems?.length ?? 0;

  return (
    <>
      <Head>
        <title>{contest.title} — Shodh-a-Code</title>
        <meta
          name="description"
          content={contest.description ?? "Competitive programming contest"}
        />
      </Head>

      <div className="min-h-screen bg-[#040713] text-slate-100">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_0%,rgba(56,189,248,0.18),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(16,185,129,0.18),transparent_45%)]" />

        <header className="border-b border-white/10 bg-[#040713]/80 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="link-orange inline-flex items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to arena
            </Link>
            <Link
              href={`/contest/${contest.id}/leaderboard`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.4em] text-slate-200 transition hover:bg-white/10"
            >
              <BarChart3 className="h-4 w-4" />
              Leaderboard
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Contest overview */}
            <section className="space-y-8">
              <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#080e1b] p-8 shadow-[0_32px_100px_-55px_rgba(56,189,248,0.6)]">
                <div className="absolute -top-24 -right-16 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />
                <div className="absolute -bottom-32 -left-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="relative space-y-6">
                  <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-[11px] font-semibold tracking-[0.4em] text-slate-300 uppercase">
                    Contest
                    {statusMeta && (
                      <span className={`rounded-full px-3 py-1 text-[11px] ${statusMeta.chip}`}>
                        {statusMeta.label}
                      </span>
                    )}
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold text-white sm:text-5xl">
                      {contest.title}
                    </h1>
                    <p className="mt-3 text-base text-slate-300">
                      {contest.description ??
                        "Solve algorithmic challenges with instant judge feedback and climb the live leaderboard."}
                    </p>
                  </div>

                  <div className="grid gap-4 rounded-3xl border border-white/10 bg-[#060b17] p-6 sm:grid-cols-3">
                    <MetaItem
                      icon={<Clock className="h-4 w-4 text-sky-300" />}
                      label="Schedule"
                      value={`${new Date(
                        contest.startTime
                      ).toLocaleString()} — ${new Date(
                        contest.endTime
                      ).toLocaleString()}`}
                    />
                    <MetaItem
                      icon={<Users className="h-4 w-4 text-emerald-300" />}
                      label="Participants"
                      value={`${participantsCount} registered`}
                    />
                    <MetaItem
                      icon={<Code2 className="h-4 w-4 text-indigo-300" />}
                      label="Problems"
                      value={`${problemsCount} curated`}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/contest/${contest.id}/leaderboard`}
                      className="inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400"
                    >
                      View leaderboard
                      <ArrowLeft className="h-4 w-4 rotate-180" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowAddProblem(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      <Plus className="h-4 w-4" />
                      Add problem
                    </button>
                  </div>
                </div>
              </div>

              {/* Problems */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-300">
                      Problems
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">
                      Challenge roster
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-300">
                    {problemsCount} listed
                  </span>
                </div>

                {contest.problems && contest.problems.length > 0 ? (
                  <div className="space-y-4">
                    {contest.problems.map((problem) => (
                      <ProblemCard
                        key={problem.id}
                        contestId={contest.id}
                        problem={problem}
                        tone={problemTone(problem.difficulty)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[28px] border border-dashed border-white/15 bg-[#080e1b] p-12 text-center">
                    <ShieldCheck className="mx-auto h-10 w-10 text-slate-500" />
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      No problems yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Add problems to populate the contest roster and open submissions.
                    </p>
                    <button
                      onClick={() => setShowAddProblem(true)}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400"
                    >
                      <Plus className="h-4 w-4" />
                      Add problem
                    </button>
                  </div>
                )}
              </section>
            </section>

            {/* Join card & tips */}
            <aside className="space-y-6">
              <div className="rounded-[32px] border border-white/10 bg-[#080e1b] p-6 shadow-[0_28px_90px_-55px_rgba(56,189,248,0.55)]">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.4em] text-sky-300">
                      Shodh-a-Code
                    </span>
                    <h2 className="text-2xl font-semibold text-white">
                      Join the contest
                    </h2>
                    <p className="text-sm text-slate-400">
                      Authenticate with your handle to jump into the workspace and start submitting solutions.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 rounded-full border border-white/10 bg-[#060b17] p-1 text-xs font-semibold uppercase tracking-[0.4em] text-slate-300">
                    {(["login", "register"] as JoinMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setJoinMode(mode)}
                        className={`rounded-full px-3 py-2 transition ${
                          joinMode === mode
                            ? "bg-sky-500 text-slate-900 shadow-[0_16px_40px_-30px_rgba(56,189,248,0.9)]"
                            : "hover:bg-slate-800/60"
                        }`}
                      >
                        {mode === "login" ? "Login" : "Register"}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Contest ID
                    </label>
                    <input
                      disabled
                      value={contest.id}
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-slate-300"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="e.g. coder123"
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Password
                    </label>
                    <input
                      type="password"
                      placeholder="Not required yet"
                      disabled
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-slate-500"
                    />
                    <p className="text-xs text-slate-500">
                      Authentication is username-based in this build. Password support is on the roadmap.
                    </p>
                  </div>

                  <button
                    onClick={handleJoinContest}
                    disabled={joining || joinMode === "register"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700/60 disabled:text-slate-300"
                  >
                    {joining ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Joining...
                      </>
                    ) : joinMode === "register" ? (
                      "Registration coming soon"
                    ) : isParticipant ? (
                      "Already joined"
                    ) : (
                      "Enter contest"
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-[#080e1b] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                  Tips
                </p>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li className="flex items-start gap-2">
                    <Flame className="mt-0.5 h-4 w-4 text-orange-300" />
                    Submissions refresh every few seconds — keep the tab open to monitor verdicts.
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="mt-0.5 h-4 w-4 text-sky-300" />
                    Use the Monaco workspace to switch languages without losing your template.
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-300" />
                    Need to seed data? The backend ships with sample contests and problems.
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </main>

        {showAddProblem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040713]/80 backdrop-blur">
            <div className="w-full max-w-3xl rounded-[32px] border border-white/10 bg-[#080e1b] p-8 shadow-[0_40px_160px_-60px_rgba(56,189,248,0.55)]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-300">
                    Problem designer
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">
                    Add new problem
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Provide a descriptive statement, constraints, and sample test cases to enrich the contest.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddProblem(false)}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300 transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <div className="mt-8 grid gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                    Problem title
                  </label>
                  <input
                    type="text"
                    value={problemForm.title}
                    onChange={(event) =>
                      setProblemForm({ ...problemForm, title: event.target.value })
                    }
                    placeholder="e.g. Array Summation"
                    className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                    Description
                  </label>
                  <textarea
                    rows={6}
                    value={problemForm.description}
                    onChange={(event) =>
                      setProblemForm({
                        ...problemForm,
                        description: event.target.value,
                      })
                    }
                    placeholder="Describe the challenge, input/output format, and constraints."
                    className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Difficulty
                    </label>
                    <select
                      value={problemForm.difficulty}
                      onChange={(event) =>
                        setProblemForm({
                          ...problemForm,
                          difficulty: event.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Time limit (ms)
                    </label>
                    <input
                      type="number"
                      value={problemForm.timeLimit}
                      onChange={(event) =>
                        setProblemForm({
                          ...problemForm,
                          timeLimit: Number(event.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                      Memory limit (MB)
                    </label>
                    <input
                      type="number"
                      value={problemForm.memoryLimit}
                      onChange={(event) =>
                        setProblemForm({
                          ...problemForm,
                          memoryLimit: Number(event.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#060b17] px-4 py-3 text-sm text-white focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-white">Test cases</h4>
                    <button
                      onClick={() =>
                        setProblemForm({
                          ...problemForm,
                          testCases: [
                            ...problemForm.testCases,
                            { input: "", expectedOutput: "" },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      <Plus className="h-3 w-3" />
                      Add case
                    </button>
                  </div>

                  <div className="space-y-4">
                    {problemForm.testCases.map((tc, index) => (
                      <div
                        key={index}
                        className="grid gap-4 rounded-2xl border border-white/10 bg-[#060b17] p-4 sm:grid-cols-2"
                      >
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                            Sample input
                          </label>
                          <textarea
                            rows={3}
                            value={tc.input}
                            onChange={(event) => {
                              const next = [...problemForm.testCases];
                              next[index] = { ...next[index], input: event.target.value };
                              setProblemForm({ ...problemForm, testCases: next });
                            }}
                            className="w-full rounded-xl border border-white/10 bg-[#040713] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-400">
                            Expected output
                          </label>
                          <textarea
                            rows={3}
                            value={tc.expectedOutput}
                            onChange={(event) => {
                              const next = [...problemForm.testCases];
                              next[index] = {
                                ...next[index],
                                expectedOutput: event.target.value,
                              };
                              setProblemForm({ ...problemForm, testCases: next });
                            }}
                            className="w-full rounded-xl border border-white/10 bg-[#040713] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setShowAddProblem(false);
                      setProblemForm(EMPTY_PROBLEM);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddProblem}
                    disabled={addingProblem}
                    className="inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700/60 disabled:text-slate-300"
                  >
                    {addingProblem ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Add problem
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* Helper components to be inserted with final layout */
function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400">
        <span className="rounded-full border border-white/10 bg-white/5 p-2">
          {icon}
        </span>
        {label}
      </div>
      <p className="text-sm text-slate-200">{value}</p>
    </div>
  );
}

function ProblemCard({
  contestId,
  problem,
  tone,
}: {
  contestId: string | string[];
  problem: Problem;
  tone: string;
}) {
  return (
    <Link
      href={`/contest/${contestId}/problem/${problem.id}`}
      className="group block rounded-[26px] border border-white/10 bg-[#0b1224] p-6 transition hover:-translate-y-1 hover:border-sky-400/40 hover:shadow-[0_30px_80px_-55px_rgba(56,189,248,0.8)]"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.4em] ${tone}`}
          >
            {problem.difficulty}
          </span>
          <span className="text-xs text-slate-400">
            {new Date(problem.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="flex gap-3 text-xs text-slate-300">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Clock className="h-4 w-4 text-sky-300" />
            {problem.timeLimit} ms
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Users className="h-4 w-4 text-emerald-300" />
            {problem.memoryLimit} MB
          </span>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <h3 className="text-xl font-semibold text-white transition group-hover:text-sky-200">
          {problem.title}
        </h3>
        <p className="text-sm text-slate-400 line-clamp-3">{problem.description}</p>
      </div>
      <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-sky-200">
        Solve problem
        <ArrowLeft className="h-4 w-4 rotate-180 transition group-hover:-translate-x-1" />
      </div>
    </Link>
  );
}
