'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Home, Upload, FolderOpen, BarChart2, Settings, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const navigationItems = [
  { icon: Home, label: 'Dashboard', href: '/dashboard' },
  { icon: Upload, label: 'Upload Document', href: '/dashboard/upload' },
  { icon: FolderOpen, label: 'My Documents', href: '/dashboard/documents' },
  { icon: BarChart2, label: 'Analytics', href: '/dashboard/analytics', badge: 'Soon' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open = true, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm lg:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-[240px] glassmorphism-sidebar flex flex-col transition-transform lg:translate-x-0 z-40 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'rgba(255, 255, 255, 0.55)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.75)',
        }}
      >
        {/* Logo Section */}
        <div className="p-6 pb-8 border-b border-white/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <span className="font-semibold text-base text-gray-900">DocuSense</span>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 lg:hidden p-2 hover:bg-black/5 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-6 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const disabled = item.badge === 'Soon';

            return (
              <div key={item.href} className="relative">
                <Link
                  href={disabled ? '#' : item.href}
                  onClick={(e) => disabled && e.preventDefault()}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-violet-600/12 text-violet-600 font-semibold border-l-3 border-l-violet-600 pl-2'
                      : disabled
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-500 hover:bg-violet-600/6 hover:text-violet-600'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto text-xs font-semibold bg-cyan-500/20 text-cyan-700 px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-6 border-t border-white/50">
          <div className="mb-4 pb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center mb-2">
              <span className="text-white text-xs font-semibold">
                {user?.full_name?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{user?.full_name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || 'user@email.com'}</p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-600 border border-red-600/30 rounded-lg hover:bg-red-600/8 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
