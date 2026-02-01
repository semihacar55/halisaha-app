import React from 'react';

const Logo = ({ className = "h-8", showText = true, textClassName = "text-xl" }) => {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className="relative flex items-center justify-center w-10 h-10 bg-neon-green rounded-xl shadow-[0_0_15px_rgba(57,255,20,0.5)] transform -rotate-6 overflow-hidden border-2 border-black/20">
                {/* Stylized 'S' or Pitch Field mark */}
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-black drop-shadow-sm">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" opacity="0.8" />
                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>

            {showText && (
                <div className={`font-black tracking-[-0.05em] italic ${textClassName}`}>
                    <span className="text-white">SAHADA</span>
                    <span className="text-neon-green">YIZ</span>
                </div>
            )}
        </div>
    );
};

export default Logo;
