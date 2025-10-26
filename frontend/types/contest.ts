export interface User {
  id: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  createdAt: string;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  timeLimit: number;
  memoryLimit: number;
  createdAt: string;
  updatedAt: string;
  testCases: TestCase[];
}

export interface Contest {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
  problems: Problem[];
  participations: ContestParticipation[];
  _count?: {
    participations: number;
  };
}

export interface ContestParticipation {
  id: string;
  joinedAt: string;
  user: User;
}

export interface Submission {
  id: string;
  code: string;
  language: string;
  status:
    | "Pending"
    | "Accepted"
    | "Wrong Answer"
    | "Time Limit Exceeded"
    | "Runtime Error"
    | "Compilation Error";
  executionTime?: number;
  memoryUsed?: number;
  createdAt: string;
  updatedAt: string;
  user: User;
  problem: Problem;
  contest: Contest;
}

export interface LeaderboardEntry {
  user: User;
  solvedCount: number;
  totalTime: number;
  submissionCount: number;
}
