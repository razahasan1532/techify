'use client';

import React from 'react';
import { Question } from '@/lib/types';
import { CheckCircle2, Bookmark, BookOpen, Code2, Clock, Check } from 'lucide-react';

interface QuestionPaletteProps {
  questions: Question[];
  currentIndex: number;
  onSelect: (index: number) => void;
  answersMap: Record<string, any>;
  reviewMap: Record<string, boolean>;
}

export default function QuestionPalette({
  questions,
  currentIndex,
  onSelect,
  answersMap,
  reviewMap
}: QuestionPaletteProps) {
  // Partition questions into Part 1 (MCQ) and Part 2 (Coding)
  const mcqItems = questions
    .map((q, originalIdx) => ({ q, originalIdx }))
    .filter(({ q }) => q.type === 'mcq');

  const codingItems = questions
    .map((q, originalIdx) => ({ q, originalIdx }))
    .filter(({ q }) => q.type === 'coding');

  const totalAnswered = questions.filter(
    (q) => answersMap[q._id] !== undefined && answersMap[q._id] !== ''
  ).length;

  const mcqAnswered = mcqItems.filter(
    ({ q }) => answersMap[q._id] !== undefined && answersMap[q._id] !== ''
  ).length;

  const codingAnswered = codingItems.filter(
    ({ q }) => answersMap[q._id] !== undefined && answersMap[q._id] !== ''
  ).length;

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4">
      {/* Header & Overall Progress */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div>
          <h3 className="text-sm font-semibold text-white tracking-wide">Question Navigator</h3>
          <span className="text-[11px] text-zinc-400">
            {totalAnswered} of {questions.length} Attempted
          </span>
        </div>
        <span className="text-xs text-indigo-400 font-mono font-bold bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
          Q{currentIndex + 1}
        </span>
      </div>

      {/* Status Legend */}
      <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 pb-2 border-b border-zinc-800/60">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500 text-emerald-400 inline-block"></span>
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-amber-500/20 border border-amber-500 text-amber-400 inline-block"></span>
          <span>Marked Review</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-indigo-500/30 border-2 border-indigo-400 inline-block"></span>
          <span>Current</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-zinc-800 border border-zinc-700 inline-block"></span>
          <span>Unanswered</span>
        </div>
      </div>

      {/* Part 1: Multiple Choice Questions (MCQ) */}
      {mcqItems.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Part 1: MCQ</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
              {mcqAnswered}/{mcqItems.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 max-h-44 overflow-y-auto pr-1">
            {mcqItems.map(({ q, originalIdx }, subIdx) => {
              const isCurrent = originalIdx === currentIndex;
              const isAnswered = answersMap[q._id] !== undefined && answersMap[q._id] !== '';
              const isMarked = reviewMap[q._id];

              let btnClass = 'bg-zinc-800/80 border-zinc-700 text-zinc-400 hover:border-zinc-500';

              if (isAnswered && isMarked) {
                btnClass = 'bg-amber-600/30 border-amber-500 text-amber-300 font-bold';
              } else if (isAnswered) {
                btnClass = 'bg-emerald-600/30 border-emerald-500 text-emerald-300 font-bold';
              } else if (isMarked) {
                btnClass = 'bg-amber-600/20 border-dashed border-amber-500 text-amber-400 font-semibold';
              }

              if (isCurrent) {
                btnClass += ' ring-2 ring-emerald-500 ring-offset-2 ring-offset-zinc-900 border-emerald-400 text-white shadow-lg shadow-emerald-500/20';
              }

              return (
                <button
                  key={q._id || originalIdx}
                  onClick={() => onSelect(originalIdx)}
                  title={`MCQ Q${subIdx + 1} (Overall #${originalIdx + 1}): ${q.title}`}
                  className={`h-8 rounded-lg border text-[11px] flex items-center justify-center font-mono transition-all cursor-pointer ${btnClass}`}
                >
                  {subIdx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Part 2: Coding Challenges (if available) */}
      {codingItems.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400">
              <Code2 className="w-3.5 h-3.5" />
              <span>Part 2: Coding</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
              {codingAnswered}/{codingItems.length}
            </span>
          </div>

          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {codingItems.map(({ q, originalIdx }, subIdx) => {
              const isCurrent = originalIdx === currentIndex;
              const isAnswered = answersMap[q._id] !== undefined && answersMap[q._id] !== '';
              const isMarked = reviewMap[q._id];

              let cardClass = 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700 text-zinc-300';

              if (isAnswered && isMarked) {
                cardClass = 'bg-amber-950/30 border-amber-500/60 text-amber-200';
              } else if (isAnswered) {
                cardClass = 'bg-emerald-950/30 border-emerald-500/60 text-emerald-200';
              } else if (isMarked) {
                cardClass = 'bg-amber-950/20 border-amber-500/40 text-amber-300';
              }

              if (isCurrent) {
                cardClass += ' ring-2 ring-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20 bg-indigo-950/30';
              }

              return (
                <button
                  key={q._id || originalIdx}
                  onClick={() => onSelect(originalIdx)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${cardClass}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="font-mono font-bold text-[11px] text-indigo-400">
                        Problem {subIdx + 1}
                      </span>
                      {q.difficulty && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                          q.difficulty === 'Easy'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : q.difficulty === 'Hard'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {q.difficulty}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-zinc-200 truncate">{q.title}</p>
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {q.marks || 10} pts &bull; Overall #{originalIdx + 1}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {isAnswered ? (
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400">
                        <Check className="w-3 h-3" />
                      </span>
                    ) : isMarked ? (
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center text-amber-400">
                        <Bookmark className="w-3 h-3" />
                      </span>
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700 block"></span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
