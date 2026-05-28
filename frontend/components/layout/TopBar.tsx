'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Bell, Upload, Menu, Settings, User, LogOut } from 'lucide-react';
import { Sidebar } from './Sidebar';

interface TopBarProps {
  title?: string;
  breadcrumb?: Array<{ label: string; href?: string }>;
}

export function TopBar({ title = 'Dashboard', breadcrumb }: TopBarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();

  const isUploadPage = pathname === '/dashboard/upload';

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header
        className="fixed top-0 left-0 right-0 z-30 border-b"
        style={{
          background: 'rgba(255, 255, 255, 0.50)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.70)',
          paddingLeft: `calc(var(--sidebar-width, 240px))`,
          height: 'var(--topbar-height, 64px)',
        }}
      >
        <div className="h-full px-8 flex items-center justify-between gap-4 lg:pl-8">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-black/5 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
              {breadcrumb && breadcrumb.length > 0 && (
                <div className="flex items-center gap-2 mt-0.5">
                  {breadcrumb.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      {item.href ? (
                        <Link href={item.href} className="text-xs text-gray-500 hover:text-violet-600">
                          {item.label}
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-500">{item.label}</span>
                      )}
                      {idx < breadcrumb.length - 1 && (
                        <span className="text-xs text-gray-400">/</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Search */}
            <button
              className="hidden md:flex p-2 rounded-full hover:bg-black/5 transition-colors text-gray-600"
              title="Search"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* Notifications */}
            <button
              className="relative p-2 rounded-full hover:bg-black/5 transition-colors text-gray-600"
              title="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* Upload CTA - Only show on dashboard, not upload page */}
            {!isUploadPage && (
              <Link
                href="/dashboard/upload"
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg font-medium text-sm hover:bg-violet-700 transition-all hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
              >
                <Upload className="w-4 h-4" />
                <span>Upload</span>
              </Link>
            )}

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center text-white font-semibold text-xs hover:ring-2 hover:ring-violet-600/40 transition-all"
              >
                U
              </button>

              {userMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-lg border bg-white/95 backdrop-blur-md shadow-xl py-2 z-50"
                  style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(0, 0, 0, 0.06)',
                  }}
                >
                  <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-violet-600/10 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  <button
                    onClick={() => setUserMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-600/10 transition-colors border-t border-gray-200/50"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
