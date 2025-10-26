import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Clock,
  Code,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Editor } from "@monaco-editor/react";
import { Problem, Submission, User } from "@/types/contest";

export default function ProblemDetail() {
  const router = useRouter();
  const { id, problemId } = router.query;

  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [pollingSubmission, setPollingSubmission] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (id && problemId) {
      fetchProblem();
      fetchSubmissions();
    }
  }, [id, problemId]);

  useEffect(() => {
    if (pollingSubmission) {
      const interval = setInterval(() => {
        checkSubmissionStatus(pollingSubmission);
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [pollingSubmission]);

  // Set default code templates based on language
  useEffect(() => {
    const getDefaultCode = (lang: string) => {
      switch (lang) {
        case 'python':
          return `# Python solution
import sys

def solve():
    # Read input
    input_data = sys.stdin.read().strip()
    lines = input_data.split('\\n')
    
    # Your solution here
    pass

if __name__ == "__main__":
    solve()`;
        case 'javascript':
          return `// JavaScript solution
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function solve() {
    // Your solution here
}

rl.on('line', (line) => {
    // Process input
    solve();
});`;
        case 'cpp':
          return `#include <bits/stdc++.h>
using namespace std;

int main() {
    string line;
    vector<string> input_lines;
    
    // Read all input lines
    while (getline(cin, line)) {
        input_lines.push_back(line);
    }
    
    if (input_lines.size() >= 2) {
        // Parse the first line as a vector
        string nums_str = input_lines[0];
        int target = stoi(input_lines[1]);
        
        // Remove brackets and parse numbers
        nums_str = nums_str.substr(1, nums_str.length() - 2); // Remove [ and ]
        stringstream ss(nums_str);
        vector<int> nums;
        string num;
        
        while (getline(ss, num, ',')) {
            nums.push_back(stoi(num));
        }
        
        // Your solution here
        
        // Print result in the expected format
        // cout << "result" << endl;
    }
    
    return 0;
}`;
        default:
          return '';
      }
    };

    if (language && !code) {
      setCode(getDefaultCode(language));
    }
  }, [language]);

  const fetchProblem = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contests/${id}`
      );
      const contest = await response.json();
      const problemData = contest.problems?.find(
        (p: Problem) => p.id === problemId
      );
      setProblem(problemData);
    } catch (error) {
      console.error("Error fetching problem:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/submissions?contestId=${id}`
      );
      const data = await response.json();
      setSubmissions(data);
    } catch (error) {
      console.error("Error fetching submissions:", error);
    }
  };

  const checkSubmissionStatus = async (submissionId: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/submissions/${submissionId}`
      );
      const submission = await response.json();

      if (submission.status !== "Pending") {
        setPollingSubmission(null);
        fetchSubmissions(); // Refresh submissions list
      }
    } catch (error) {
      console.error("Error checking submission status:", error);
      setPollingSubmission(null);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      alert("Please write some code before submitting!");
      return;
    }

    setSubmitting(true);

    try {
      // Create a temporary user for anonymous submissions
      const userResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: `user_${Date.now()}` }),
        }
      );

      if (!userResponse.ok) {
        throw new Error("Failed to create user");
      }

      const user = await userResponse.json();

      // Submit the code
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/submissions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user.id,
            contestId: id,
            problemId: problemId,
            code: code,
            language: language,
          }),
        }
      );

      if (response.ok) {
        const submission = await response.json();
        setPollingSubmission(submission.id);
        fetchSubmissions();
        alert("Code submitted successfully! Check the results below.");
      } else {
        console.error("Failed to submit code");
        alert("Failed to submit code. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting code:", error);
      alert("Error submitting code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Accepted":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "Wrong Answer":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "Time Limit Exceeded":
        return <Clock className="h-5 w-5 text-blue-500" />;
      case "Runtime Error":
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case "Compilation Error":
        return <AlertCircle className="h-5 w-5 text-purple-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Accepted":
        return "status-accepted";
      case "Wrong Answer":
        return "status-wrong-answer";
      case "Time Limit Exceeded":
        return "status-time-limit";
      case "Runtime Error":
        return "status-runtime-error";
      case "Compilation Error":
        return "status-compilation-error";
      default:
        return "status-pending";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex justify-center items-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            Problem not found
          </h1>
          <Link href={`/contest/${id}`} className="btn btn-primary">
            Back to Contest
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{problem.title} - Shodh-a-Code</title>
        <meta name="description" content={problem.description} />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        {/* Header */}
        <header className="bg-slate-950/80 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-14">
              <Link
                href={`/contest/${id}`}
                className="link-orange flex items-center text-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Back
              </Link>
              <div className="flex items-center space-x-3">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-sm rounded-xl border border-white/10 bg-slate-950/80 px-3 py-1.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="cpp">C++</option>
                </select>
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !code.trim()}
                  className="btn btn-primary text-sm"
                >
                  {submitting ? "Running..." : "Run"}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Problem Description */}
            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex items-center mb-4">
                  <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        problem.difficulty === "Easy"
                          ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                          : problem.difficulty === "Medium"
                          ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                          : "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                      }`}
                  >
                    {problem.difficulty}
                  </span>
                  <div className="ml-4 flex items-center space-x-4 text-sm text-slate-400">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {problem.timeLimit}ms
                    </div>
                    <div className="flex items-center">
                      <Code className="h-4 w-4 mr-1" />
                      {problem.memoryLimit}MB
                    </div>
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-white mb-4">
                  {problem.title}
                </h1>
                <div className="prose max-w-none">
                  <div className="whitespace-pre-wrap text-slate-300">
                    {problem.description}
                  </div>
                </div>
              </div>

              {/* Submissions */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Recent Submissions
                </h3>
                {submissions.length > 0 ? (
                  <div className="space-y-3">
                    {submissions.slice(0, 5).map((submission) => (
                      <div
                        key={submission.id}
                        className="flex items-center justify-between p-3 bg-slate-900/60 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(submission.status)}
                          <span
                            className={`status-badge ${getStatusBadgeClass(
                              submission.status
                            )}`}
                          >
                            {submission.status}
                          </span>
                        </div>
                        <div className="text-sm text-slate-400">
                          {submission.executionTime
                            ? `${submission.executionTime}ms`
                            : "-"}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400">No submissions yet</p>
                )}
              </div>
            </div>

            {/* Code Editor */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Code Editor
                </h3>
                <div className="flex items-center space-x-2">
                  <Code className="h-5 w-5 text-blue-500" />
                  <span className="text-sm font-medium text-slate-300 capitalize">
                    {language}
                  </span>
                </div>
              </div>
              <div className="code-editor-container">
                <Editor
                  height="500px"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value || "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: "on",
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                  }}
                />
              </div>

              {/* Sample Code Templates */}
              <div className="mt-4">
                <h4 className="text-sm font-medium text-slate-300 mb-2">
                  Sample Template:
                </h4>
                <pre className="bg-slate-900/60 p-3 rounded text-sm overflow-x-auto">
                  {language === "python"
                    ? `# Python template
def solve():
    # Your code here
    pass

if __name__ == "__main__":
    solve()`
                    : `// JavaScript template
function solve() {
    // Your code here
}

solve();`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
