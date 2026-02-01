import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Repeat, User, MessageCircle } from 'lucide-react';

const Navbar = () => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 z-[100] px-4 pb-6 pt-2 pointer-events-none">
            <div className="glass-panel mx-auto max-w-lg rounded-2xl p-2 flex justify-around items-center shadow-2xl dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-gray-200 dark:border-white/10 pointer-events-auto bg-white/95 dark:bg-black/80 backdrop-blur-xl">
                <NavLink
                    to="/discover"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${isActive ? 'text-neon-green bg-gray-100 dark:bg-white/5 shadow-sm dark:shadow-[0_0_15px_rgba(57,255,20,0.1)] translate-y-[-4px]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                >
                    <Home size={22} strokeWidth={2.5} />
                    <span className="text-[9px] font-bold mt-1 tracking-wide">Keşfet</span>
                </NavLink>

                <NavLink
                    to="/transfer"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${isActive ? 'text-neon-green bg-gray-100 dark:bg-white/5 shadow-sm dark:shadow-[0_0_15px_rgba(57,255,20,0.1)] translate-y-[-4px]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                >
                    <Repeat size={22} strokeWidth={2.5} />
                    <span className="text-[9px] font-bold mt-1 tracking-wide">Transfer</span>
                </NavLink>

                <NavLink
                    to="/messages"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${isActive ? 'text-neon-green bg-gray-100 dark:bg-white/5 shadow-sm dark:shadow-[0_0_15px_rgba(57,255,20,0.1)] translate-y-[-4px]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                >
                    <MessageCircle size={22} strokeWidth={2.5} />
                    <span className="text-[9px] font-bold mt-1 tracking-wide">Mesajlar</span>
                </NavLink>

                <NavLink
                    to="/team"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${isActive ? 'text-neon-green bg-gray-100 dark:bg-white/5 shadow-sm dark:shadow-[0_0_15px_rgba(57,255,20,0.1)] translate-y-[-4px]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                >
                    <Users size={22} strokeWidth={2.5} />
                    <span className="text-[9px] font-bold mt-1 tracking-wide">Takım</span>
                </NavLink>

                <NavLink
                    to="/profile"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${isActive ? 'text-neon-green bg-gray-100 dark:bg-white/5 shadow-sm dark:shadow-[0_0_15px_rgba(57,255,20,0.1)] translate-y-[-4px]' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                >
                    <User size={22} strokeWidth={2.5} />
                    <span className="text-[9px] font-bold mt-1 tracking-wide">Profil</span>
                </NavLink>
            </div>
        </nav>
    );
};

export default Navbar;
