import React, { useState, useEffect } from 'react';
import { TURKEY_CITIES, POSITIONS } from '../constants/locations';

const PlayerFilterContent = ({ onApply, onClose }) => {
    const [filters, setFilters] = useState({
        city: '',
        district: '',
        position: '',
        rating: 0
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

    const handleReset = () => {
        const resetFilters = {
            city: '',
            district: '',
            position: '',
            rating: 0
        };
        setFilters(resetFilters);
        onApply(resetFilters);
        onClose();
    };

    return (
        <div className="space-y-6">
            {/* Location Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-3 font-bold uppercase tracking-wider">Şehir / İlçe</label>
                <div className="grid grid-cols-2 gap-3">
                    <select
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-neon-green transition-colors appearance-none text-sm font-bold"
                        value={filters.city}
                        onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    >
                        <option value="">Tüm Şehirler</option>
                        {Object.keys(TURKEY_CITIES).map(city => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>

                    <select
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-neon-green transition-colors appearance-none text-sm font-bold"
                        value={filters.district}
                        onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                        disabled={!filters.city}
                    >
                        <option value="">Tüm İlçeler</option>
                        {availableDistricts.map(district => (
                            <option key={district} value={district}>{district}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Position Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-3 font-bold uppercase tracking-wider">Mevki</label>
                <div className="grid grid-cols-2 gap-2">
                    {POSITIONS.map(opt => (
                        <button
                            key={opt}
                            onClick={() => setFilters({ ...filters, position: filters.position === opt ? '' : opt })}
                            className={`py-3 px-3 rounded-xl text-xs font-black transition-all border text-center ${filters.position === opt
                                ? 'bg-neon-green text-black border-neon-green shadow-glow'
                                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {/* Rating Section (Simplified for now) */}
            <div>
                <label className="block text-sm text-gray-400 mb-3 font-bold uppercase tracking-wider">Minimum Reyting</label>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {[0, 70, 80, 85, 90].map(val => (
                        <button
                            key={val}
                            onClick={() => setFilters({ ...filters, rating: val })}
                            className={`flex-none px-4 py-2 rounded-xl text-xs font-black transition-all border ${filters.rating === val
                                ? 'bg-neon-green text-black border-neon-green'
                                : 'bg-white/5 border-white/10 text-gray-300'
                                }`}
                        >
                            {val === 0 ? 'Tümü' : `${val}+`}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    onClick={handleReset}
                    className="flex-1 bg-white/5 text-gray-400 font-black py-4 rounded-xl border border-white/10 hover:bg-white/10 transition-all"
                >
                    TEMİZLE
                </button>
                <button
                    onClick={handleApply}
                    className="flex-[2] bg-neon-green text-black font-black py-4 rounded-xl hover:bg-[#32e010] active:scale-95 transition-all shadow-[0_0_20px_rgba(57,255,20,0.4)]"
                >
                    UYGULA
                </button>
            </div>
        </div>
    );
};

export default PlayerFilterContent;
