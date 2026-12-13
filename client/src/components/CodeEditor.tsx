'use client';

import React from 'react';
import Editor from '@monaco-editor/react';

interface CodeEditorProps {
  language: 'python' | 'java' | 'cpp' | 'c' | 'javascript';
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

const MONACO_LANGUAGE_MAP: Record<string, string> = {
  python: 'python',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  javascript: 'javascript'
};

export default function CodeEditor({ language, value, onChange, readOnly = false }: CodeEditorProps) {
  const monacoLang = MONACO_LANGUAGE_MAP[language] || 'javascript';

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-zinc-800 bg-[#1e1e1e] flex flex-col">
      <div className="px-4 py-2 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs text-zinc-400 select-none">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70 inline-block"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70 inline-block"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70 inline-block"></span>
          <span className="ml-2 font-mono text-zinc-300">solution.{language === 'cpp' ? 'cpp' : language === 'javascript' ? 'js' : language}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="uppercase tracking-wider font-semibold text-[11px] text-indigo-400">
            {language.toUpperCase()}
          </span>
          <span className="text-zinc-500">UTF-8</span>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <Editor
          height="100%"
          language={monacoLang}
          value={value}
          theme="vs-dark"
          onChange={(val) => onChange(val || '')}
          options={{
            readOnly,
            fontSize: 14,
            fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
            lineNumbers: 'on',
            bracketPairColorization: { enabled: true },
            cursorBlinking: 'smooth',
            smoothScrolling: true
          }}
          loading={
            <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
              <span className="animate-pulse">Loading Monaco Code Editor...</span>
            </div>
          }
        />
      </div>
    </div>
  );
}
