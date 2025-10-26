import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, Trophy, Medal, Award } from "lucide-react";
import { LeaderboardEntry } from "@/types/contest";

export default function Leaderboard() {
  const router = useRouter();
  const { id } = router.query;

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchLeaderboard();
    }
  }, [id]);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests/${id}/leaderboard`
      );
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-5 w-5 text-amber-300" />;
      case 1:
        return <Medal className="h-5 w-5 text-slate-200" />;
      case 2:
        return <Award className="h-5 w-5 text-orange-300" />;
      default:
        return (
          <span className="text-lg font-bold text-slate-300">
            #{index + 1}
          </span>
        );
    }
  };

  const getRankColor = (index: number) => {
    switch (index) {
      case 0:
        return "border border-amber-400/50 bg-amber-500/10 shadow-[0_25px_80px_-50px_rgba(251,191,36,0.75)]";
      case 1:
        return "border border-slate-400/40 bg-slate-500/10";
      case 2:
        return "border border-orange-400/40 bg-orange-500/10";
      default:
        return "border border-white/10 bg-[#0b1224]";
    }
  };

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040713] text-slate-100">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-sky-500/40 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Leaderboard - Shodh-a-Code</title>
        <meta name="description" content="Contest leaderboard" />
      </Head>

      <div className="min-h-screen bg-[#040713] text-slate-100">
        {/* Header */}
        <header className="border-b border-white/10 bg-[#040713]/80 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href={`/contest/${id}`}
              className="link-orange inline-flex items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to contest
            </Link>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-200">
              <Trophy className="h-4 w-4 text-amber-200" />
              Leaderboard
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          {leaderboard.length > 0 ? (
            <div className="space-y-4">
              {leaderboard.map((entry, index) => (
                <div
                  key={entry.user.id}
                  className={`rounded-[28px] p-6 transition-all duration-200 hover:-translate-y-1 ${getRankColor(
                    index
                  )}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-12 h-12">
                        {getRankIcon(index)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {entry.user.username}
                        </h3>
                        <p className="text-sm text-slate-300">
                          {entry.submissionCount} submission
                          {entry.submissionCount !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-bold text-sky-200">
                        {entry.solvedCount}
                      </div>
                      <div className="text-sm text-slate-300">
                        problem{entry.solvedCount !== 1 ? "s" : ""} solved
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-semibold text-white">
                        {formatTime(entry.totalTime)}
                      </div>
                      <div className="text-sm text-slate-300">total time</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy className="mx-auto mb-4 h-16 w-16 text-slate-500" />
              <h3 className="mb-2 text-lg font-medium text-white">
                No submissions yet
              </h3>
              <p className="text-slate-400">
                Be the first to solve a problem!
              </p>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
