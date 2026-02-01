import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Logo from './Logo';

const Layout = () => {
    return (
        <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] font-sans selection:bg-neon-green selection:text-black pb-20 transition-colors duration-300">
            {/* Top Header Placeholder if needed */}
            <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3 transition-colors duration-300">
                <Logo />
            </header>

            <main className="max-w-lg mx-auto p-4">
                <Outlet />
            </main>

            <Navbar />
        </div>
    );
};

export default Layout;
