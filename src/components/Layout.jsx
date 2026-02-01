import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    return (
        <div className="min-h-screen bg-dark-bg text-white font-sans selection:bg-neon-green selection:text-black pb-20">
            {/* Top Header Placeholder if needed */}
            <header className="sticky top-0 z-40 bg-dark-bg/80 backdrop-blur-md border-b border-gray-800 px-4 py-3">
                <h1 className="text-xl font-sport font-bold tracking-wider text-neon-green">
                    MAÇ BUL
                </h1>
            </header>

            <main className="max-w-lg mx-auto p-4">
                <Outlet />
            </main>

            <Navbar />
        </div>
    );
};

export default Layout;
