import React, { useState, useEffect } from 'react';
import { TURKEY_CITIES, POSITIONS } from '../constants/locations';

const FilterContent = ({ onApply, onClose }) => {
    const [filters, setFilters] = useState({
        city: '',
        district: '',
        date: '',
        position: '',
        timeStart: '00:00',
        timeEnd: '23:59'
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

    return (
        <div className="space-y-5">
            {/* Location Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Konum</label>
                <div className="grid grid-cols-2 gap-3">
                    <select
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-neon-green transition-colors appearance-none text-sm"
                        value={filters.city}
                        onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    >
                        <option value="">İl Seçiniz</option>
                        {Object.keys(TURKEY_CITIES).map(city => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>

                    <select
                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-neon-green transition-colors appearance-none text-sm"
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

            {/* Date Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Tarih</label>
                <div className="flex gap-2">
                    {['Bugün', 'Yarın', 'Haftasonu'].map(opt => (
                        <button
                            key={opt}
                            onClick={() => setFilters({ ...filters, date: filters.date === opt ? '' : opt })}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${filters.date === opt
                                ? 'bg-neon-green text-black border-neon-green'
                                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {/* Time Range Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Saat Aralığı</label>
                <div className="flex items-center gap-2">
                    <input
                        type="time"
                        value={filters.timeStart}
                        onChange={(e) => setFilters({ ...filters, timeStart: e.target.value })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-white text-sm w-full focus:border-neon-green outline-none"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                        type="time"
                        value={filters.timeEnd}
                        onChange={(e) => setFilters({ ...filters, timeEnd: e.target.value })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-white text-sm w-full focus:border-neon-green outline-none"
                    />
                </div>
            </div>

            {/* Position Section */}
            <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Mevki</label>
                <div className="grid grid-cols-2 gap-2">
                    {POSITIONS.map(opt => (
                        <button
                            key={opt}
                            onClick={() => setFilters({ ...filters, position: filters.position === opt ? '' : opt })}
                            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border text-center ${filters.position === opt
                                ? 'bg-neon-green text-black border-neon-green'
                                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={handleApply}
                className="w-full bg-neon-green text-black font-black py-4 rounded-xl mt-4 hover:bg-[#32e010] active:scale-95 transition-all shadow-[0_0_20px_rgba(57,255,20,0.4)]"
            >
                FİLTRELERİ UYGULA
            </button>
        </div>
    );
};

export default FilterContent;
