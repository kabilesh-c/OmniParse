'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Clock,
  FileText,
  Zap,
  Brain,
  Star,
} from 'lucide-react';
import Confetti from '@/components/Confetti';
import { DashboardLayout } from '@/components/layout';
import { useJobStatus } from '@/hooks/useJobStatus';

const stages = [
  { label: 'Preprocessing', sub: 'Preparing document', icon: FileText },
  { label: 'OCR', sub: 'Extracting text', icon: FileText },
  { label: 'Extracting', sub: 'LLM analysis', icon: Brain },
  { label: 'Classification', sub: 'Identifying type', icon: Zap },
  { label: 'Scoring', sub: 'Confidence calc', icon: Star },
  { label: 'Complete', sub: 'Done', icon: CheckCircle },
];

export default function ProcessingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const jobId = params.get('jobId');

  const {
    jobState,
    streamingText,
    isCompleted,
    error,
  } = useJobStatus(jobId);

  const [elapsedTime, setElapsedTime] = useState(0);

  // Timer for elapsed time
  useEffect(() => {
    if (isCompleted) return;
    
    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 0.1);
    }, 100);
    
    return () => clearInterval(interval);
  }, [isCompleted]);

  // Auto-redirect on completion
  useEffect(() => {
    if (isCompleted) {
      const timer = setTimeout(() => {
        router.push(`/dashboard/documents`);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isCompleted, router]);

  if (!jobId) {
    return (
      <DashboardLayout
        title="Processing"
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Processing' },
        ]}
      >
        <div className="text-center py-12">
          <p className="text-red-600 font-semibold">No job ID provided</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout
        title="Processing"
        breadcrumb={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Processing' },
        ]}
      >
        <div className="text-center py-12">
          <p className="text-red-600 font-semibold">Error: {error}</p>
        </div>
      </DashboardLayout>
    );
  }

  const currentStage = typeof jobState?.current_stage === 'number' ? jobState.current_stage : 0;
  const activeStage = Math.min(currentStage, stages.length - 1);

  return (
    <DashboardLayout
      title="Processing"
      breadcrumb={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Processing' },
      ]}
    >
      <div
        className="min-h-screen rounded-3xl p-8 md:p-12"
        style={{
          background: 'linear-gradient(135deg, #1F2937 0%, #111827 100%)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Pipeline */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-1"
          >
            <div className="space-y-4">
              {stages.map((stage, idx) => {
                const Icon = stage.icon;
                const isComplete = idx < activeStage;
                const isActive = idx === activeStage;
                const status = isComplete ? 'complete' : isActive ? 'active' : 'pending';

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative"
                  >
                    <div
                      className="p-4 rounded-xl flex items-start gap-3 cursor-pointer hover:shadow-lg transition-all"
                      style={{
                        background:
                          status === 'complete'
                            ? 'rgba(124, 58, 237, 0.20)'
                            : status === 'active'
                              ? 'rgba(124, 58, 237, 0.10)'
                              : 'rgba(255, 255, 255, 0.05)',
                        border:
                          status === 'complete'
                            ? '1px solid rgba(124, 58, 237, 0.40)'
                            : status === 'active'
                              ? '1px solid rgba(124, 58, 237, 0.60)'
                              : '1px solid rgba(255, 255, 255, 0.10)',
                      }}
                    >
                      <motion.div
                        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          background:
                            status === 'complete'
                              ? 'rgba(124, 58, 237, 0.30)'
                              : status === 'active'
                                ? 'rgba(124, 58, 237, 0.20)'
                                : 'rgba(255, 255, 255, 0.05)',
                        }}
                      >
                        {status === 'complete' ? (
                          <CheckCircle className="w-6 h-6 text-white" />
                        ) : status === 'active' ? (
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
                      {status === 'active' && (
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
                              status === 'complete'
                                ? 'white'
                                : status === 'active'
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
                {stages[activeStage]?.label}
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
              {activeStage === 2 && (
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
                    {streamingText || 'Waiting for LLM analysis...'}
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
                    animate={{ scale: 1.1 }}
                    transition={{
                      duration: 0.5,
                      ease: [0.34, 1.56, 0.64, 1],
                    }}
                  >
                    <CheckCircle className="w-10 h-10 text-white" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mt-4">
                    Processing Complete!
                  </h3>
                  <p className="text-white/60 mt-2">
                    Redirecting to results...
                  </p>
                </div>
              )}

              {activeStage < 2 && activeStage > 5 && (
                <div className="text-center py-12">
                  <p className="text-white/60">
                    {stages[activeStage]?.sub}...
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Confetti */}
      <Confetti active={isCompleted} colors={['#7C3AED', '#06B6D4', '#EC4899']} />
    </DashboardLayout>
  );
}
