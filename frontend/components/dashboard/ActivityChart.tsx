'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { ArrowRight } from 'lucide-react';

const data = [
  { day: 'S', value: 2 },
  { day: 'M', value: 4 },
  { day: 'T', value: 3 },
  { day: 'W', value: 5 },
  { day: 'T', value: 6 },
  { day: 'F', value: 4 },
  { day: 'S', value: 7 },
];

export function ActivityChart() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div
      className="rounded-2xl p-6 h-full flex flex-col"
      style={{
        background: 'rgba(255, 255, 255, 0.65)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.80)',
        boxShadow: '0 4px 24px rgba(124, 58, 237, 0.07)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Activity</h3>
          <p className="text-xs text-gray-500 mt-0.5">Documents this week</p>
        </div>
        <ArrowRight className="w-4 h-4 text-gray-400" />
      </div>

      <div className="flex-1 flex items-center justify-center">
        {isLoaded && (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 20 }}>
              <XAxis
                dataKey="day"
                stroke="rgba(0, 0, 0, 0.1)"
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Bar dataKey="value" fill="#7C3AED" radius={[4, 4, 0, 0]}>
                {data.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={idx === 6 ? '#7C3AED' : 'rgba(124, 58, 237, 0.25)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="text-xs text-gray-500 text-center mt-2">Last 7 days</div>
    </div>
  );
}
