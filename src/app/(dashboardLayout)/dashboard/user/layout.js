'use client';

import React from 'react';
import UserSidebar from '@/components/User/UserSidebar';
import ProtectedRoute from '@/app/providers/protectedRoutes';
import NotificationBell from '@/components/Shared/NotificationBell';

const UserLayout = ({ children }) => {
    return (
        <ProtectedRoute allowedRoles={["user", "student", "parent", "admin", "superAdmin"]}>
            <div className="min-h-screen bg-[#f8fafb]">
                <UserSidebar />

                {/* Main Content — matches sidebar width */}
                <main className="min-h-screen transition-all duration-300 lg:ml-[260px]">
                    {/* Sticky Top Bar */}
                    <header className="sticky top-0 z-30 h-14 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center justify-end px-5 lg:px-7">
                        <NotificationBell />
                    </header>

                    {/* Content */}
                    <div className="p-4 lg:p-6 xl:p-7">
                        {children}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
};

export default UserLayout;
