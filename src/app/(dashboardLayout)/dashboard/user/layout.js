import React from 'react';
import UserSidebar from '@/components/User/UserSidebar';
import ProtectedRoute from '@/app/providers/protectedRoutes';
import NotificationBell from '@/components/Shared/NotificationBell';

const UserLayout = ({ children }) => {
    return (
        <ProtectedRoute allowedRoles={["user", "student", "parent", "admin", "superAdmin"]}>
            <div className="min-h-screen bg-slate-50">
                {/* Sidebar */}
                <UserSidebar />

                {/* Main Content */}
                <main
                    className="
            min-h-screen
            transition-all
            duration-300
            lg:ml-72
          "
                >
                    {/* Top Bar with Notification Bell */}
                    <div className="flex items-center justify-end px-6 lg:px-8 pt-4">
                        <NotificationBell />
                    </div>
                    <div className="p-6 lg:p-8 pt-2">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 min-h-[calc(100vh-6rem)]">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
};

export default UserLayout;
