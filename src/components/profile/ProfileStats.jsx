import React from 'react';

const ProfileStats = ({ matches, goals, assists }) => {
    return (
        <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-white/10">
            <div className="text-center group cursor-default">
                <div className="text-2xl font-black text-white group-hover:text-neon-green transition-colors">{matches}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Maç</div>
            </div>
            <div className="text-center border-l border-r border-white/5 group cursor-default">
                <div className="text-2xl font-black text-white group-hover:text-neon-green transition-colors">{goals}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Gol</div>
            </div>
            <div className="text-center group cursor-default">
                <div className="text-2xl font-black text-white group-hover:text-neon-green transition-colors">{assists}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Asist</div>
            </div>
        </div>
    );
};

export default ProfileStats;
