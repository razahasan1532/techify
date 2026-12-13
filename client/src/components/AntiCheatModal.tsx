'use client';

import React from 'react';
import { AlertTriangle, ShieldAlert, Maximize2 } from 'lucide-react';

interface AntiCheatModalProps {
  isOpen: boolean;
  violations: number;
  maxViolations: number;
  onAcknowledge: () => void;
  onRequestFullscreen?: () => void;
  isFullscreenRequired?: boolean;
}

export default function AntiCheatModal({
  isOpen,
  violations,
  maxViolations,
  onAcknowledge,
  onRequestFullscreen,
  isFullscreenRequired = false
}: AntiCheatModalProps) {
  if (!isOpen) return null;

  const isCritical = violations >= maxViolations;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-zinc-900 border border-rose-500/40 rounded-2xl p-6 shadow-2xl shadow-rose-950/50 flex flex-col gap-4 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <ShieldAlert className="w-8 h-8 animate-pulse" />
        </div>

        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Proctoring Warning</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Tab switching or leaving the assessment window is strictly monitored.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 text-xs flex flex-col gap-1">
          <div className="flex justify-between text-zinc-400">
            <span>Violations Recorded:</span>
            <span className={`font-mono font-bold ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
              {violations} / {maxViolations}
            </span>
          </div>
          {isCritical && (
            <p className="text-rose-400 font-semibold mt-1">
              Warning limit exceeded! Your assessment has been flagged for administrative review.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-2">
          {isFullscreenRequired && onRequestFullscreen && (
            <button
              onClick={onRequestFullscreen}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/30"
            >
              <Maximize2 className="w-4 h-4" />
              Re-enter Fullscreen Mode
            </button>
          )}

          <button
            onClick={onAcknowledge}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-sm transition-colors"
          >
            I Understand & Resume Test
          </button>
        </div>
      </div>
    </div>
  );
}
