'use client';

import Link from 'next/link';
import { FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const recentDocuments = [
  {
    id: '1',
    name: 'Marksheet_2024.pdf',
    type: 'Marksheet',
    time: '2 hours ago',
    status: 'done',
  },
  {
    id: '2',
    name: 'Aadhaar_Scan.jpg',
    type: 'Aadhaar',
    time: '5 hours ago',
    status: 'done',
  },
  {
    id: '3',
    name: 'Degree_Certificate.pdf',
    type: 'Degree',
    time: '1 day ago',
    status: 'done',
  },
  {
    id: '4',
    name: 'Invoice_2024.pdf',
    type: 'Other',
    time: '3 days ago',
    status: 'failed',
  },
];

export function RecentDocuments() {
  return (
    <div
      className="rounded-2xl p-6 h-full flex flex-col"
      style={{
        background: '#1C1C2E',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.20)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-white">Recent</h3>
        <Link href="/dashboard/documents" className="text-xs text-white/40 hover:text-white/60">
          + View all
        </Link>
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto">
        {recentDocuments.map((doc) => (
          <Link
            key={doc.id}
            href={`/dashboard/documents/${doc.id}`}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: 'rgba(124, 58, 237, 0.15)',
              }}
            >
              <FileText className="w-4 h-4 text-violet-400" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{doc.name}</p>
              <p className="text-xs text-white/45">{doc.type} · {doc.time}</p>
            </div>

            <div
              className="px-2 py-1 rounded-md text-xs font-semibold flex-shrink-0"
              style={{
                background:
                  doc.status === 'done'
                    ? 'rgba(34, 197, 94, 0.15)'
                    : 'rgba(239, 68, 68, 0.15)',
                color:
                  doc.status === 'done'
                    ? '#22C55E'
                    : '#EF4444',
              }}
            >
              {doc.status === 'done' ? 'Done' : 'Failed'}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
