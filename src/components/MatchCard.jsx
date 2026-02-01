import React, { useState } from 'react';
import { MapPin, Clock, Users, Star, ArrowRight, AlertCircle } from 'lucide-react';

const MatchCard = ({ match, onJoin, onVote }) => {
    const isFinished = match.status === 'finished';
    const isOpponentSearch = match.match_type === 'opponent_search';
    const maxPlayers = match.max_players || 14;
    const currentPlayers = match.current_players || 0;
    const missingCount = maxPlayers - currentPlayers;
    const isFull = missingCount <= 0 && !isFinished;
    const [requestSent, setRequestSent] = useState(false);
    const isJoined = match.isJoined || false;

    const handleJoinClick = (e) => {
        e.stopPropagation();
        if (onJoin) {
            onJoin();
            setRequestSent(true);
        }
    };

    return (
        <div className="glass-card relative overflow-hidden group hover:bg-white/10 transition-all duration-300 border border-white/10">
            {/* Status Strip */}
            <div className={`absolute top-0 left-0 w-1 h-full ${isFinished ? 'bg-gray-600' : (isFull ? 'bg-red-500' : isOpponentSearch ? 'bg-orange-500 shadow-[0_0_10px_#f97316]' : 'bg-neon-green shadow-[0_0_10px_#39ff14]')}`}></div>

            <div className="p-5 pl-7">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-xl font-black italic text-white tracking-wide group-hover:text-neon-green transition-colors">{match.title}</h3>
                            {isOpponentSearch && (
                                <span className="text-[9px] font-black bg-orange-500 text-white px-1.5 py-0.5 rounded italic">RAKİP ARANIYOR</span>
                            )}
                        </div>
                        <div className="flex items-center text-gray-400 text-xs font-bold gap-1">
                            <MapPin size={12} className="text-neon-green" />
                            {match.city && match.district ? `${match.city}, ${match.district}` : match.location}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-black text-white leading-none">{match.time}</div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase">
                            {match.date.includes('-')
                                ? match.date.split('-').reverse().join('.')
                                : match.date}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                        {isOpponentSearch ? (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-500">
                                    <Users size={16} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase">EV SAHİBİ</span>
                                    <span className="text-sm font-black text-white italic">{match.teams?.name || 'Belirtilmedi'}</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Avatars */}
                                <div className="flex -space-x-2">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="w-8 h-8 rounded-full bg-gray-700 border-2 border-dark-bg flex items-center justify-center text-[10px] font-bold text-gray-300">
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                    ))}
                                    {currentPlayers > 3 && (
                                        <div className="w-8 h-8 rounded-full bg-dark-surface border-2 border-dark-bg flex items-center justify-center text-[10px] font-bold text-gray-400">
                                            +{currentPlayers - 3}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col">
                                    <div className="text-xs text-gray-400 font-bold">
                                        <span className="text-white">{currentPlayers}</span> / {maxPlayers} Oyuncu
                                    </div>
                                    {/* Dynamic Missing Player Badge */}
                                    {!isFinished && !isFull && missingCount > 0 && (
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <span className="text-[10px] font-black text-black bg-neon-green px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(57,255,20,0.4)] animate-pulse">
                                                {missingCount} EKSİK
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Action Button */}
                    {isFinished ? (
                        <button
                            onClick={(e) => { e.stopPropagation(); onVote && onVote(match); }}
                            className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs py-2 px-4 rounded-xl font-black flex items-center gap-1.5 hover:bg-yellow-500 hover:text-black transition-all"
                        >
                            <Star size={14} className={isFinished ? "fill-current" : ""} />
                            OYLA
                        </button>
                    ) : isFull ? (
                        <button className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-2 px-4 rounded-xl font-black cursor-not-allowed opacity-70">
                            DOLU
                        </button>
                    ) : (
                        <button
                            onClick={handleJoinClick}
                            disabled={isJoined || requestSent}
                            className={`
                                text-xs py-2 px-5 rounded-xl font-black flex items-center gap-1.5 transition-all shadow-lg
                                ${isJoined
                                    ? 'bg-green-900/30 text-green-400 border border-green-500/30 cursor-default'
                                    : requestSent
                                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 cursor-default'
                                        : isOpponentSearch
                                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] active:scale-95'
                                            : 'bg-gradient-to-r from-neon-green to-emerald-500 text-black hover:shadow-[0_0_15px_rgba(57,255,20,0.4)] active:scale-95'}
                            `}
                        >
                            {isJoined ? 'KATILDIN' : requestSent ? 'İSTEK GÖNDERİLDİ' : (isOpponentSearch ? 'MEYDAN OKU' : 'KATIL')}
                            {!isJoined && !requestSent && <ArrowRight size={14} strokeWidth={3} />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MatchCard;
