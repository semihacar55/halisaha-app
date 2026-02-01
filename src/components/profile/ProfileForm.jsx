import React from 'react';
import { TURKEY_CITIES, POSITIONS } from '../../constants/locations';

const ProfileForm = ({ tempUser, setTempUser, onCancel, onSave }) => {
    return (
        <div className="w-full space-y-3 animate-fade-in px-2">
            <input
                value={tempUser.name}
                onChange={e => setTempUser({ ...tempUser, name: e.target.value })}
                className="input-field text-center font-black text-xl"
                placeholder="Ad Soyad"
            />
            <div className="grid grid-cols-2 gap-3">
                <select
                    value={tempUser.position}
                    onChange={e => setTempUser({ ...tempUser, position: e.target.value })}
                    className="input-field text-sm font-bold uppercase text-neon-green"
                >
                    <option value="Belirtilmedi">Mevki Seçilmedi</option>
                    {POSITIONS.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                </select>
                <input
                    type="number"
                    value={tempUser.age || ''}
                    onChange={e => setTempUser({ ...tempUser, age: e.target.value })}
                    className="input-field text-center font-bold"
                    placeholder="Yaş"
                />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <select
                    value={tempUser.city}
                    onChange={e => setTempUser({ ...tempUser, city: e.target.value, district: '' })}
                    className="input-field text-sm font-bold"
                >
                    <option value="">Şehir Seçiniz</option>
                    {Object.keys(TURKEY_CITIES).map(city => <option key={city} value={city}>{city}</option>)}
                </select>
                <select
                    value={tempUser.district}
                    onChange={e => setTempUser({ ...tempUser, district: e.target.value })}
                    className="input-field text-sm font-bold"
                    disabled={!tempUser.city}
                >
                    <option value="">İlçe Seçiniz</option>
                    {tempUser.city && TURKEY_CITIES[tempUser.city]?.map(dist => <option key={dist} value={dist}>{dist}</option>)}
                </select>
            </div>
            <textarea
                value={tempUser.bio}
                onChange={e => setTempUser({ ...tempUser, bio: e.target.value })}
                className="input-field text-center text-sm min-h-[80px]"
                placeholder="Kısa Biyografi..."
            />
            <div className="flex gap-2 justify-center pt-2">
                <button onClick={onCancel} className="btn-secondary py-2 px-4 text-sm">İptal</button>
                <button onClick={onSave} className="btn-primary py-2 px-6 text-sm">Kaydet</button>
            </div>
        </div>
    );
};

export default ProfileForm;
