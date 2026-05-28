'use client';

import { ReactNode } from 'react';
import { TopBar, TopBarProps } from './TopBar';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  breadcrumb?: TopBarProps['breadcrumb'];
}

export function DashboardLayout({ children, title, breadcrumb }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen">
      <TopBar title={title} breadcrumb={breadcrumb} />

      {/* Main Content Area */}
      <main
        className="ml-0 lg:ml-[240px] mt-[64px] p-8 lg:p-8"
        style={{
          minHeight: 'calc(100vh - 64px)',
          paddingLeft: 'var(--spacing-2xl)',
          paddingRight: 'var(--spacing-2xl)',
        }}
      >
        {children}
      </main>
    </div>
  );
}
