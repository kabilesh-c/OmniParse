'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  Sliders,
  ScanLine,
  Sparkles,
  BarChart2,
  CheckCircle,
  Clock,
  ChevronDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const stages = [
  { icon: Upload, label: 'Uploading', sub: 'Securing your document' },
  { icon: Sliders, label: 'Preprocessing', sub: 'Enhancing image quality' },
  { icon: ScanLine, label: 'OCR Scanning', sub: 'Dual-engine text extraction' },
  { icon: Sparkles, label: 'AI Extracting', sub: 'Structuring with LLM' },
  { icon: BarChart2, label: 'Scoring', sub: 'Calculating confidence' },
  { icon: CheckCircle, label: 'Complete', sub: 'Ready to view' },
];

type StageStatus = 'pending' | 'active' | 'complete' | 'failed';

interface PipelineStage {
  status: StageStatus;
}

export default function PipelineVisualizer() {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [stageStates, setStageStates] = useState<PipelineStage[]>(
    stages.map((_, idx) => ({
      status: idx === 0 ? 'active' : 'pending',
    }))
  );

  // Simulate pipeline progression
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 0.1);
    }, 100);

    return () => clearInterval(timer);
  }, []);

  // Simulate stage progression
  useEffect(() => {
    const stageInterval = setInterval(() => {
      setActiveStage((prev) => {
        if (prev < stages.length - 1) {
          setStageStates((states) => {
            const newStates = [...states];
            if (newStates[prev].status === 'active') {
              newStates[prev].status = 'complete';
              newStates[prev + 1].status = 'active';
            }
            return newStates;
          });
          return prev + 1;
        } else {
          // Final stage complete - fire confetti
          if (stageStates[prev].status === 'active') {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.5 },
              colors: ['#7C3AED', '#06B6D4', '#22C55E', '#F59E0B'],
            });

            setStageStates((states) => {
              const newStates = [...states];
              newStates[prev].status = 'complete';
              return newStates;
            });
          }
          return prev;
        }
      });
    }, 2000);

    return () => clearInterval(stageInterval);
  }, [stageStates]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Panel - Stage Visualizer */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl p-10 lg:col-span-1"
          style={{
            background: 'rgba(15, 15, 30, 0.88)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.10)',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.20)',
          }}
        >
          {/* File Info */}
          <div className="mb-8 pb-8 border-b border-white/10">
            <p className="text-sm text-white/45 mb-1">FILE</p>
            <p className="text-white font-semibold truncate">Marksheet_2024.pdf</p>
            <p className="text-xs text-white/30 mt-1">2.4 MB • Marksheet</p>
          </div>

          {/* Stages */}
          <div className="space-y-2">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const state = stageStates[idx];
              const isActive = idx === activeStage;

              return (
                <motion.div key={idx} className="relative">
                  {/* Connector Line */}
                  {idx < stages.length - 1 && (
                    <motion.div
                      className="absolute left-6 top-12 w-0.5 h-8"
                      style={{
                        background:
                          state.status === 'complete'
                            ? '#7C3AED'
                            : 'rgba(255, 255, 255, 0.08)',
                      }}
                      initial={{ scaleY: 0 }}
                      animate={{
                        scaleY:
                          state.status === 'complete'
                            ? 1
                            : 0,
                      }}
                      transition={{
                        duration: 0.4,
                        ease: 'easeOut',
                      }}
                    />
                  )}

                  {/* Stage Node */}
                  <div className="flex items-start gap-4">
                    <motion.div
                      className="relative w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1.5"
                      style={{
                        background:
                          state.status === 'complete'
                            ? 'linear-gradient(135deg, #7C3AED, #06B6D4)'
                            : state.status === 'active'
                              ? 'rgba(124, 58, 237, 0.25)'
                              : 'rgba(255, 255, 255, 0.05)',
                        border:
                          state.status === 'active'
                            ? '1.5px solid #7C3AED'
                            : state.status === 'complete'
                              ? 'none'
                              : '1.5px solid rgba(255, 255, 255, 0.10)',
                      }}
                      initial={{ scale: 0.5 }}
                      animate={{
                        scale: state.status === 'complete' ? 1 : 1,
                      }}
                      transition={{
                        duration: 0.4,
                        ease: [0.34, 1.56, 0.64, 1],
                      }}
                    >
                      {state.status === 'complete' ? (
                        <CheckCircle className="w-6 h-6 text-white" />
                      ) : state.status === 'active' ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        >
                          <Icon className="w-6 h-6 text-amber-200" />
                        </motion.div>
                      ) : (
                        <Icon className="w-6 h-6 text-white/25" />
                      )}
                    </motion.div>

                    {/* Pulse Ring for Active */}
                    {state.status === 'active' && (
                      <motion.div
                        className="absolute w-12 h-12 rounded-full border-1.5"
                        style={{ borderColor: 'rgba(124, 58, 237, 0.4)' }}
                        animate={{
                          scale: [1, 1.5],
                          opacity: [1, 0],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                        }}
                      />
                    )}

                    {/* Stage Info */}
                    <div className="flex-1 pt-1.5">
                      <p
                        className="font-semibold text-sm"
                        style={{
                          color:
                            state.status === 'complete'
                              ? 'white'
                              : state.status === 'active'
                                ? '#F3E8FF'
                                : 'rgba(255, 255, 255, 0.35)',
                        }}
                      >
                        {stage.label}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{
                          color: 'rgba(255, 255, 255, 0.45)',
                        }}
                      >
                        {stage.sub}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Elapsed Time */}
          <div className="flex items-center gap-2 mt-8 pt-8 border-t border-white/10">
            <Clock className="w-4 h-4 text-white/35" />
            <span
              className="font-mono text-sm"
              style={{ color: 'rgba(255, 255, 255, 0.35)' }}
            >
              {elapsedTime.toFixed(1)}s
            </span>
          </div>
        </motion.div>

        {/* Right Panel - Live Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-2"
        >
          {/* Stage Badge */}
          <div className="mb-6">
            <div
              className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white"
              style={{
                background: 'rgba(124, 58, 237, 0.20)',
                border: '1px solid rgba(124, 58, 237, 0.40)',
              }}
            >
              {stages[activeStage].label}
            </div>
          </div>

          {/* Live Content Area */}
          <motion.div
            key={activeStage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl p-8"
            style={{
              background: 'rgba(15, 15, 30, 0.70)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.20)',
            }}
          >
            {activeStage === 3 && (
              <div>
                <p
                  className="text-xs uppercase tracking-wider mb-3"
                  style={{ color: 'rgba(255, 255, 255, 0.35)' }}
                >
                  Live Extraction
                </p>
                <div
                  className="p-4 rounded-lg min-h-[200px] font-mono text-sm"
                  style={{
                    background: 'rgba(0, 0, 0, 0.50)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    color: '#67E8F9',
                    lineHeight: '1.6',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                  }}
                >
                  {`{"holder": {"name": "Rahul Singh", "dob": "15/06/1998", "gender": "M"|`}
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    _
                  </motion.span>
                </div>
              </div>
            )}

            {activeStage === 5 && (
              <div className="text-center py-12">
                <motion.div
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
                  }}
                  initial={{ scale: 0.3 }}
                  animate={{ scale: 1.1, then: 1 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                >
                  <CheckCircle className="w-10 h-10 text-white" />
                </motion.div>

                <h2 className="text-2xl font-bold text-white mb-1">Analysis Complete!</h2>
                <p className="text-white/60 mb-6">Redirecting to results...</p>

                <motion.div
                  className="w-12 h-12 rounded-full mx-auto border-2"
                  style={{
                    borderTop: '2px solid #7C3AED',
                    borderRight: '2px solid transparent',
                    borderBottom: '2px solid transparent',
                    borderLeft: '2px solid transparent',
                  }}
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 2,
                    ease: 'easeInOut',
                  }}
                />
              </div>
            )}

            {activeStage !== 3 && activeStage !== 5 && (
              <div className="flex items-center justify-center h-32">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  style={{ display: 'inline-block' }}
                >
                  <div
                    className="w-8 h-8 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, #7C3AED, transparent)',
                      borderRadius: '50%',
                    }}
                  />
                </motion.div>
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
