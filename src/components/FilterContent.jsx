import React, { useState, useEffect } from 'react';
import { TURKEY_CITIES, POSITIONS } from '../constants/locations';

const FilterContent = ({ matchType, onApply, onClose, initialFilters }) => {
    const [filters, setFilters] = useState({
        city: initialFilters?.city || '',
        district: initialFilters?.district || '',
        date: initialFilters?.date || '',
        position: initialFilters?.position || '',
        timeStart: initialFilters?.timeStart || '00:00',
        timeEnd: initialFilters?.timeEnd || '23:59',
        maxPlayers: initialFilters?.maxPlayers || ''
    });

    const [availableDistricts, setAvailableDistricts] = useState([]);

    useEffect(() => {
        if (filters.city && TURKEY_CITIES[filters.city]) {
            setAvailableDistricts(TURKEY_CITIES[filters.city]);
        } else {
            setAvailableDistricts([]);
            setFilters(prev => ({ ...prev, district: '' }));
        }
    }, [filters.city]);

    const handleApply = () => {
        onApply(filters);
        onClose();
    };

    const isPlayerSearch = matchType === 'player_search';

    return (
        <div className="space-y-6">
            {/* Header Info */}
            <div className="pb-2 border-b border-white/5">
                <p className="text-[11px] font-black text-neon-green uppercase tracking-[0.2em]">
                    {isPlayerSearch ? 'Oyuncu Arama Filtreleri' : 'Rakip Arama Filtreleri'}
                </p>
            </div>

            {/* Location Section */}
            <div className="space-y-3">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Konum</label>
                <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                        <select
                            className="input-field py-3 text-sm appearance-none"
                            value={filters.city}
                            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                        >
                            <option value="">İl Seçiniz</option>
                            {Object.keys(TURKEY_CITIES).map(city => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </select>
                    </div>

                    <div className="relative">
                        <select
                            className="input-field py-3 text-sm appearance-none"
                            value={filters.district}
                            onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                            disabled={!filters.city}
                        >
                            <option value="">İlçe Seçiniz</option>
                            {availableDistricts.map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Date Section */}
            <div className="space-y-3">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Tarih Seçimi</label>
                <input
                    type="date"
                    value={filters.date}
                    onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                    className="input-field py-3 text-sm"
                />
            </div>

            {/* Time Range Section */}
            <div className="space-y-3">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Maç Saati</label>
                <div className="flex items-center gap-3">
                    <div className="flex-1">
                        <input
                            type="time"
                            value={filters.timeStart}
                            onChange={(e) => setFilters({ ...filters, timeStart: e.target.value })}
                            className="input-field py-3 text-sm text-center"
                        />
                    </div>
                    <span className="text-gray-600 font-black">-</span>
                    <div className="flex-1">
                        <input
                            type="time"
                            value={filters.timeEnd}
                            onChange={(e) => setFilters({ ...filters, timeEnd: e.target.value })}
                            className="input-field py-3 text-sm text-center"
                        />
                    </div>
                </div>
            </div>

            {/* Position Section - ONLY FOR PLAYER SEARCH */}
            {isPlayerSearch && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">İhtiyaç Duyulan Mevki</label>
                    <div className="grid grid-cols-2 gap-2">
                        {POSITIONS.map(opt => (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => setFilters({ ...filters, position: filters.position === opt ? '' : opt })}
                                className={`py-3 px-3 rounded-xl text-xs font-black transition-all border text-center ${filters.position === opt
                                    ? 'bg-neon-green text-black border-neon-green'
                                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                    }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {!isPlayerSearch && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">Maç Boyutu (Kişi Sayısı)</label>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { label: '5v5', val: 10 },
                            { label: '6v6', val: 12 },
                            { label: '7v7', val: 14 }
                        ].map(opt => (
                            <button
                                key={opt.val}
                                type="button"
                                onClick={() => setFilters({ ...filters, maxPlayers: filters.maxPlayers === opt.val ? '' : opt.val })}
                                className={`py-3 px-3 rounded-xl text-xs font-black transition-all border text-center ${filters.maxPlayers === opt.val
                                    ? 'bg-neon-green text-black border-neon-green'
                                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                    }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <button
                onClick={handleApply}
                className="w-full bg-neon-green text-black font-black py-4 rounded-2xl mt-4 hover:shadow-[0_0_30px_rgba(57,255,20,0.4)] active:scale-95 transition-all text-sm tracking-widest"
            >
                FİLTRELERİ UYGULA
            </button>
        </div>
    );
};

export default FilterContent;
