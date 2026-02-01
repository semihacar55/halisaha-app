import React, { useState } from 'react';
import { ArrowLeft, Bell, Check, X, Trophy, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const Notifications = () => {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([
        {
            id: 1,
            type: 'invite',
            title: 'Takım Daveti',
            message: 'Yıldızlar FC seni takıma davet etti.',
            time: '2 saat önce',
            read: false
        },
        {
            id: 2,
            type: 'award',
            title: 'Tebrikler!',
            message: 'Maçın adamı seçildin! 🏆',
            time: 'Dün',
            read: true
        },
        {
            id: 3,
            type: 'alert',
            title: 'Eksik Oyuncu',
            message: 'Yarınki maç için 1 kişi eksik.',
            time: '2 gün önce',
            read: true
        }
    ]);

    const handleAction = (id, action) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        if (action === 'accept') {
            toast.success('Davet kabul edildi! ✅');
        } else if (action === 'reject') {
            toast.info('Davet reddedildi. ❌');
        }
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        toast.success('Tümü okundu olarak işaretlendi. ✅');
    };

    return (
        <div className="pb-24 pt-6 px-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 sticky top-0 glass-panel z-20 -mx-4 px-4 py-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-gray-900 dark:text-white hover:bg-white/10 transition-all">
                        <ArrowLeft size={24} />
                    </button>
                    <h2 className="text-3xl font-black tracking-wide">Bildirimler</h2>
                </div>
                <button onClick={markAllRead} className="text-xs text-neon-green font-bold hover:text-green-400 transition-colors bg-neon-green/10 px-3 py-1.5 rounded-lg border border-neon-green/20">
                    Tümünü Oku
                </button>
            </div>

            <div className="space-y-4">
                {notifications.length === 0 ? (
                    <div className="text-center text-gray-500 py-20 flex flex-col items-center">
                        <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
                            <Bell size={40} className="opacity-20 text-gray-900 dark:text-gray-900 dark:text-white" />
                        </div>
                        <p className="font-medium text-lg text-gray-600 dark:text-gray-400">Yeni bildirim yok.</p>
                        <p className="text-sm text-gray-600 mt-2">Şu an için her şey sakin.</p>
                    </div>
                ) : (
                    notifications.map(notif => (
                        <div key={notif.id} className={`glass-card p-4 flex gap-4 transition-all duration-300 ${!notif.read ? 'border-neon-green/30 bg-neon-green/5 shadow-[0_0_15px_rgba(57,255,20,0.05)]' : 'bg-gray-100 dark:bg-gray-100 dark:bg-white/5 opacity-80 hover:opacity-100 hover:bg-white/10'}`}>
                            <div className="mt-1">
                                {notif.type === 'invite' && <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-lg"><Bell size={20} /></div>}
                                {notif.type === 'award' && <div className="w-10 h-10 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400 shadow-lg"><Trophy size={20} /></div>}
                                {notif.type === 'alert' && <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shadow-lg"><AlertCircle size={20} /></div>}
                            </div>

                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-gray-900 dark:text-gray-900 dark:text-white text-base mb-1">{notif.title}</h3>
                                    {!notif.read && <div className="w-2 h-2 bg-neon-green rounded-full shadow-[0_0_8px_rgba(57,255,20,0.8)] animate-pulse"></div>}
                                </div>
                                <p className="text-gray-300 text-sm mb-3 leading-relaxed">{notif.message}</p>

                                {notif.type === 'invite' && (
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            onClick={() => handleAction(notif.id, 'accept')}
                                            className="flex-1 bg-gradient-to-r from-neon-green to-emerald-500 text-black text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:shadow-[0_0_15px_rgba(57,255,20,0.4)] transition-all transform active:scale-95"
                                        >
                                            <Check size={16} strokeWidth={3} /> KABUL ET
                                        </button>
                                        <button
                                            onClick={() => handleAction(notif.id, 'reject')}
                                            className="flex-1 bg-gray-100 dark:bg-gray-100 dark:bg-neon-green/10 text-neon-green border border-neon-green/20 text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-all"
                                        >
                                            <X size={16} strokeWidth={3} /> REDDET
                                        </button>
                                    </div>
                                )}
                                <div className="mt-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider text-right">{notif.time}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Notifications;
