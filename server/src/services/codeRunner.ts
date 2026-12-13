import axios from 'axios';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

export type SupportedLanguage = 'python' | 'java' | 'cpp' | 'c' | 'javascript';

export interface CodeExecutionRequest {
  language: SupportedLanguage;
  code: string;
  stdin?: string;
}

export interface CodeExecutionResult {
  stdout: string;
  stderr: string;
  output: string;
  exitCode: number;
  duration?: number;
}

export interface TestCaseEvaluation {
  testCaseIndex: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  error?: string;
  duration?: number;
}

// Judge0 CE Language IDs
const JUDGE0_LANGUAGE_IDS: Record<SupportedLanguage, number> = {
  python: 100, // Python 3.12.5 (fallback 71)
  javascript: 102, // Node.js 22.08.0 (fallback 63)
  java: 91, // JDK 17.0.6 (fallback 62)
  cpp: 105, // C++ GCC 14.1.0 (fallback 54)
  c: 103 // C GCC 14.1.0 (fallback 50)
};

const JUDGE0_FALLBACK_IDS: Record<SupportedLanguage, number> = {
  python: 71,
  javascript: 63,
  java: 62,
  cpp: 54,
  c: 50
};

const JUDGE0_API_URL = 'https://ce.judge0.com/submissions?wait=true';

/**
 * Executes a script locally via child process with timeout and stdin piping
 */
function runLocalProcess(
  command: string,
  args: string[],
  stdin: string,
  timeoutMs = 6000
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    let proc: any;
    try {
      proc = spawn(command, args, { windowsHide: true });
    } catch (err: any) {
      return resolve({ stdout: '', stderr: err.message || 'Spawn failed', exitCode: 1 });
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        proc.kill('SIGKILL');
      } catch (_) {}
    }, timeoutMs);

    if (proc.stdin) {
      if (stdin) {
        proc.stdin.write(stdin);
      }
      proc.stdin.end();
    }

    if (proc.stdout) {
      proc.stdout.on('data', (chunk: Buffer) => {
        stdout += chunk.toString();
      });
    }

    if (proc.stderr) {
      proc.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
      });
    }

    proc.on('close', (code: number | null) => {
      clearTimeout(timer);
      if (timedOut) {
        resolve({
          stdout: stdout.trim(),
          stderr: 'Time Limit Exceeded (Execution exceeded 6s limit)',
          exitCode: 124
        });
      } else {
        resolve({
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          exitCode: code ?? 0
        });
      }
    });

    proc.on('error', (err: any) => {
      clearTimeout(timer);
      resolve({
        stdout: stdout.trim(),
        stderr: err.message || 'Execution error',
        exitCode: 1
      });
    });
  });
}

/**
 * Execute Python code locally via installed python binary
 */
async function executePythonLocally(code: string, stdin = ''): Promise<CodeExecutionResult> {
  const startTime = Date.now();
  const tempFile = path.join(os.tmpdir(), `techify_${Date.now()}_${Math.random().toString(36).substring(7)}.py`);

  try {
    await fs.promises.writeFile(tempFile, code, 'utf-8');
    const result = await runLocalProcess('python', [tempFile], stdin);
    return {
      stdout: result.stdout,
      stderr: result.stderr,
      output: result.stdout || result.stderr,
      exitCode: result.exitCode,
      duration: Date.now() - startTime
    };
  } finally {
    fs.promises.unlink(tempFile).catch(() => {});
  }
}

/**
 * Execute JavaScript code locally via installed node binary
 */
async function executeNodeLocally(code: string, stdin = ''): Promise<CodeExecutionResult> {
  const startTime = Date.now();
  const tempFile = path.join(os.tmpdir(), `techify_${Date.now()}_${Math.random().toString(36).substring(7)}.js`);

  try {
    await fs.promises.writeFile(tempFile, code, 'utf-8');
    const result = await runLocalProcess('node', [tempFile], stdin);
    return {
      stdout: result.stdout,
      stderr: result.stderr,
      output: result.stdout || result.stderr,
      exitCode: result.exitCode,
      duration: Date.now() - startTime
    };
  } finally {
    fs.promises.unlink(tempFile).catch(() => {});
  }
}

/**
 * Execute code via Judge0 CE public engine
 */
async function executeViaJudge0(
  language: SupportedLanguage,
  code: string,
  stdin = ''
): Promise<CodeExecutionResult> {
  const startTime = Date.now();

  let preparedCode = code;
  // If Java, normalize public class Solution to public class Main for Judge0 compatibility
  if (language === 'java') {
    if (preparedCode.includes('public class Solution')) {
      preparedCode = preparedCode.replace('public class Solution', 'public class Main');
    } else if (!preparedCode.includes('class Main') && preparedCode.includes('class Solution')) {
      preparedCode = preparedCode.replace('class Solution', 'class Main');
    }
  }

  const primaryLangId = JUDGE0_LANGUAGE_IDS[language];
  const fallbackLangId = JUDGE0_FALLBACK_IDS[language];

  const tryRequest = async (langId: number) => {
    return await axios.post(
      JUDGE0_API_URL,
      {
        source_code: preparedCode,
        language_id: langId,
        stdin: stdin || ''
      },
      {
        timeout: 15000,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  };

  try {
    let response;
    try {
      response = await tryRequest(primaryLangId);
    } catch (err: any) {
      if (fallbackLangId && fallbackLangId !== primaryLangId) {
        response = await tryRequest(fallbackLangId);
      } else {
        throw err;
      }
    }

    const data = response.data || {};
    const stdout = (data.stdout || '').trim();
    const compileOutput = (data.compile_output || '').trim();
    const stderr = (compileOutput || data.stderr || '').trim();
    const output = (stdout || compileOutput || stderr || '').trim();

    // Judge0 status id 3 is "Accepted"
    const statusId = data.status?.id || 0;
    const isSuccess = statusId === 3;
    const exitCode = isSuccess ? 0 : 1;

    return {
      stdout,
      stderr: isSuccess ? '' : stderr || data.status?.description || 'Error',
      output,
      exitCode,
      duration: Math.round((parseFloat(data.time) || 0) * 1000) || (Date.now() - startTime)
    };
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || error.message || 'Judge0 execution error';
    return {
      stdout: '',
      stderr: errorMsg,
      output: errorMsg,
      exitCode: 1,
      duration: Date.now() - startTime
    };
  }
}

/**
 * Universal code executor (Hybrid: Local for Python/JS with Judge0 fallback, Judge0 for C/C++/Java)
 */
export async function executeCode(req: CodeExecutionRequest): Promise<CodeExecutionResult> {
  const { language, code, stdin = '' } = req;

  if (language === 'python') {
    try {
      const localRes = await executePythonLocally(code, stdin);
      if (localRes.exitCode === 0 || localRes.stderr) {
        return localRes;
      }
    } catch (_) {
      // Fall through to Judge0
    }
    return executeViaJudge0(language, code, stdin);
  }

  if (language === 'javascript') {
    try {
      const localRes = await executeNodeLocally(code, stdin);
      if (localRes.exitCode === 0 || localRes.stderr) {
        return localRes;
      }
    } catch (_) {
      // Fall through to Judge0
    }
    return executeViaJudge0(language, code, stdin);
  }

  // C, C++, and Java via Judge0 CE
  return executeViaJudge0(language, code, stdin);
}

/**
 * Evaluate code against multiple test cases (sample or hidden)
 */
export async function evaluateCodeAgainstTestCases(
  language: SupportedLanguage,
  code: string,
  testCases: Array<{ input: string; output: string }>
): Promise<{
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: TestCaseEvaluation[];
}> {
  const results: TestCaseEvaluation[] = [];
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await executeCode({
      language,
      code,
      stdin: tc.input
    });

    const cleanActual = (execRes.stdout || '').trim().replace(/\r\n/g, '\n');
    const cleanExpected = (tc.output || '').trim().replace(/\r\n/g, '\n');
    const passed = execRes.exitCode === 0 && cleanActual === cleanExpected;

    if (passed) passedCount++;

    results.push({
      testCaseIndex: i + 1,
      input: tc.input,
      expectedOutput: tc.output,
      actualOutput: cleanActual,
      passed,
      error: execRes.stderr ? execRes.stderr : undefined,
      duration: execRes.duration
    });
  }

  return {
    allPassed: passedCount === testCases.length,
    passedCount,
    totalCount: testCases.length,
    results
  };
}
