'use client';

import { motion } from 'framer-motion';
import { FileText, Sparkles, Target } from 'lucide-react';
import { DashboardLayout } from '@/components/layout';
import { ActivityChart } from '@/components/dashboard/ActivityChart';
import { UploadZone } from '@/components/dashboard/UploadZone';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import { DocumentTypeBreakdown } from '@/components/dashboard/DocumentTypeBreakdown';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: number;
}) {
  return (
    <motion.div variants={itemVariants} className="flex items-start gap-3 text-right">
      <Icon className="w-5 h-5 text-gray-400 mt-1" />
      <div>
        <div className="text-4xl font-bold text-gray-900 tabular-nums">{value}</div>
        <p className="text-xs text-gray-500 mt-1">{label}</p>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 18
        ? 'Good afternoon'
        : 'Good evening';

  return (
    <DashboardLayout title="Dashboard">
      <motion.div
        className="space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Welcome Header */}
        <motion.section variants={itemVariants} className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {greeting}, Nixtio
            </h1>
            <p className="text-gray-600">Here's what's happening with your documents</p>
          </div>

          {/* Status Pills */}
          <div className="flex flex-wrap gap-2">
            <div
              className="px-4 py-2 rounded-full text-sm font-semibold text-white"
              style={{ background: '#1C1C2E' }}
            >
              Today: 4
            </div>
            <div
              className="px-4 py-2 rounded-full text-sm font-semibold text-white"
              style={{ background: '#7C3AED' }}
            >
              This Week: 12
            </div>
            <div
              className="px-4 py-2 rounded-full text-sm font-semibold text-gray-900 border"
              style={{ borderColor: 'rgba(0, 0, 0, 0.15)' }}
            >
              Total: 47
            </div>
          </div>
        </motion.section>

        {/* Stats Row */}
        <motion.section
          variants={itemVariants}
          className="flex justify-end gap-16"
        >
          <StatCard icon={FileText} label="Documents" value={47} />
          <StatCard icon={Sparkles} label="Fields Extracted" value={342} />
          <StatCard icon={Target} label="Avg Confidence" value={87} />
        </motion.section>

        {/* Bento Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Upload Zone - 2fr */}
          <div className="md:col-span-2 min-h-[260px]">
            <UploadZone />
          </div>

          {/* Activity Chart - 1fr */}
          <div className="min-h-[260px]">
            <ActivityChart />
          </div>

          {/* Recent Documents - 1fr dark */}
          <div className="min-h-[220px]">
            <RecentDocuments />
          </div>

          {/* Document Types - 1fr */}
          <div className="min-h-[220px]">
            <DocumentTypeBreakdown />
          </div>

          {/* Latest Result Preview - full width */}
          <div className="md:col-span-3">
            <div
              className="rounded-2xl p-6"
              style={{
                background: 'rgba(255, 255, 255, 0.65)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.80)',
                boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">Latest Extraction</h3>
                <a
                  href="/dashboard/documents"
                  className="text-sm text-violet-600 hover:text-violet-700 font-medium"
                >
                  View Full Report →
                </a>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {[
                  { label: 'Name', value: 'Rahul Singh', conf: 95 },
                  { label: 'DOB', value: '15/06/1998', conf: 88 },
                  { label: 'Gender', value: 'Male', conf: 92 },
                  { label: 'Address', value: 'Mumbai, India', conf: 78 },
                ].map((field, idx) => (
                  <div
                    key={idx}
                    className="flex-shrink-0 px-4 py-3 rounded-lg border"
                    style={{
                      background: 'rgba(124, 58, 237, 0.08)',
                      border: '1px solid rgba(124, 58, 237, 0.15)',
                    }}
                  >
                    <p className="text-xs uppercase text-gray-500 mb-1">{field.label}</p>
                    <p className="text-sm font-semibold text-gray-900 font-mono">
                      {field.value}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          background:
                            field.conf >= 85
                              ? '#22C55E'
                              : field.conf >= 65
                                ? '#F59E0B'
                                : '#EF4444',
                        }}
                      />
                      <span className="text-xs text-gray-500">{field.conf}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
