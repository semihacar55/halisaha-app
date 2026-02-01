import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto border py-3 pl-3 pr-8 rounded-lg shadow-2xl flex items-center gap-3 animate-in slide-in-from-right-full duration-300 relative ${toast.type === 'error'
                                ? 'bg-red-950/90 border-red-500/50 text-white shadow-red-500/10'
                                : 'bg-dark-card border-neon-green/50 text-white shadow-neon-green/10'
                            }`}
                    >
                        {toast.type === 'error' ? (
                            <X size={18} className="text-red-500" />
                        ) : (
                            <CheckCircle size={18} className="text-neon-green" />
                        )}
                        <span className="text-sm font-medium">{toast.message}</span>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
