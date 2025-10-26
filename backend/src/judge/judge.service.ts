import { Injectable, Logger } from '@nestjs/common';
import * as Docker from 'dockerode';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export type Status =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Time Limit Exceeded'
  | 'Runtime Error'
  | 'Compilation Error';

export interface ExecutionResult {
  status: Status;
  executionTime: number; // ms for the *slowest* test‑case
  memoryUsed: number;    // KB peak among test‑cases
  output?: string;       // last stdout seen
  error?: string;        // stderr / error message
}

// -----------------------------------------------------------------------------
// JudgeService
// -----------------------------------------------------------------------------

@Injectable()
export class JudgeService {
  private readonly log = new Logger(JudgeService.name);
  private readonly docker = new Docker();

  // Main entry ----------------------------------------------------------------
  async executeCode(
    code: string,
    language: 'python' | 'javascript' | 'cpp',
    testCases: TestCase[],
    timeLimitMs = 1_000,
    memoryLimitMb = 128,
  ): Promise<ExecutionResult> {
    // 1. Prepare temp dir & code file ----------------------------------------
    const dir = path.join(os.tmpdir(), 'shodh-judge', uuid());
    await fs.mkdir(dir, { recursive: true });

    const meta = this.getLangMeta(language);
    await fs.writeFile(path.join(dir, meta.file), code);

    // 2. Spin container (detached, idle) --------------------------------------
    const container = await this.createSandbox(meta.image, dir, memoryLimitMb);
    try {
      // C++ needs compilation once -------------------------------------------
      if (language === 'cpp') {
        const compile = await this.exec(container, ['g++', meta.file, '-O2', '-std=c++17', '-o', 'solution'], '', 15_000);
        if (compile.code !== 0) {
          return this.finish('Compilation Error', 0, 0, '', compile.stdout);
        }
      }

      // 3. Run each test‑case --------------------------------------------------
      let slowest = 0;
      let peakMem = 0;
      let lastOut = '';
      let status: Status = 'Accepted';

      for (const tc of testCases) {
        const cmd = language === 'cpp' ? ['./solution'] : meta.cmd;
        const run = await this.exec(container, cmd, tc.input, timeLimitMs);

        slowest = Math.max(slowest, run.time);
        peakMem = Math.max(peakMem, run.memKb);
        lastOut = run.stdout.trim();

        // Normalize outputs - strip whitespace and handle line endings
        const expected = tc.expectedOutput.trim();
        const got = lastOut.trim();

        if (run.timeout) {
          status = 'Time Limit Exceeded';
          break;
        }
        if (run.code !== 0) {
          status = 'Runtime Error';
          break;
        }
        // Compare outputs (considering different whitespace handling)
        const normalizedExpected = expected.replace(/\s+/g, ' ');
        const normalizedGot = got.replace(/\s+/g, ' ');
        
        if (normalizedGot !== normalizedExpected) {
          this.log.debug(`Expected: "${normalizedExpected}", Got: "${normalizedGot}"`);
          status = 'Wrong Answer';
          break;
        }
      }

      return this.finish(status, slowest, peakMem, lastOut);
    } catch (err: any) {
      this.log.error(err);
      return this.finish('Runtime Error', 0, 0, '', err.message);
    } finally {
      await container.remove({ force: true }).catch(() => {});
      await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  }

  // Helpers -------------------------------------------------------------------

  private getLangMeta(lang: 'python' | 'javascript' | 'cpp') {
    switch (lang) {
      case 'python':
        return { file: 'solution.py', image: 'python:3.9-alpine', cmd: ['python', 'solution.py'] };
      case 'javascript':
        return { file: 'solution.js', image: 'node:18-alpine', cmd: ['node', 'solution.js'] };
      case 'cpp':
        return { file: 'solution.cpp', image: 'gcc:latest', cmd: ['./solution'] };
    }
  }

  private async createSandbox(image: string, mountDir: string, memMb: number) {
    return this.docker.createContainer({
      Image: image,
      Cmd: ['sh', '-c', 'tail -f /dev/null'], // stay idle; exec later
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${mountDir}:/app:rw`],
        NetworkMode: 'none',
        Memory: memMb * 1024 * 1024,
        CpuQuota: 100_000,
        CpuPeriod: 100_000,
        ReadonlyRootfs: false,
      },
      Tty: false,
    }).then((c) => c.start().then(() => c));
  }

  /** Exec a command once, feed stdin, capture stdout, enforce timeout */
  private exec(
    container: Docker.Container,
    cmd: string[],
    stdin: string,
    timeoutMs: number,
  ): Promise<{ stdout: string; code: number; time: number; memKb: number; timeout: boolean }> {
    return new Promise(async (resolve, reject) => {
      try {
        const start = Date.now();
        const exec = await container.exec({ Cmd: cmd, AttachStdin: true, AttachStdout: true, AttachStderr: true });
        const stream = await exec.start({ hijack: true, stdin: true });

        let stdout = '';
        let stderr = '';
        
        stream.on('data', (chunk: Buffer) => {
          const data = chunk.toString();
          if (data.length > 0) {
            stdout += data;
          }
        });

        stream.on('error', (err) => {
          stderr += err.message;
        });

        // Write input
        stream.write(stdin);
        stream.end();

        const timer = setTimeout(() => resolve({ stdout: stdout.trim(), code: -1, time: Date.now() - start, memKb: 0, timeout: true }), timeoutMs);

        exec.inspect(async (err, data) => {
          clearTimeout(timer);
          if (err) return reject(err);
          const stats = await container.stats({ stream: false });
          const memKb = Math.round((stats.memory_stats?.usage || 0) / 1024);
          const exitCode = data.ExitCode ?? 1;
          const output = stdout.trim() || stderr.trim();
          resolve({ stdout: output, code: exitCode, time: Date.now() - start, memKb, timeout: false });
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  private finish(
    status: Status,
    time: number,
    mem: number,
    out: string,
    err?: string,
  ): ExecutionResult {
    return { status, executionTime: time, memoryUsed: mem, output: out, error: err };
  }
}
