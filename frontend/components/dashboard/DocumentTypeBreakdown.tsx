'use client';

export function DocumentTypeBreakdown() {
  const types = [
    { name: 'Aadhaar', percentage: 35, color: '#7C3AED' },
    { name: 'Marksheet', percentage: 45, color: '#06B6D4' },
    { name: 'Others', percentage: 20, color: '#22C55E' },
  ];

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
      <h3 className="text-base font-semibold text-gray-900 mb-6">By Type</h3>

      <div className="space-y-4 flex-1">
        {types.map((type) => (
          <div key={type.name}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-gray-600">{type.name}</span>
              <span className="text-sm font-semibold text-gray-900">{type.percentage}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${type.percentage}%`,
                  background: type.color,
                  animation: `width 0.8s ease-out ${types.indexOf(type) * 200}ms both`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 text-center mt-6">47 total documents</p>
    </div>
  );
}
