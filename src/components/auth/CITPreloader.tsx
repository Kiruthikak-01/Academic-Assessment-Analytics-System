import React, { useEffect, useState } from 'react';

interface CITPreloaderProps {
  onComplete: () => void;
  durationMs?: number;
}

export const CITPreloader: React.FC<CITPreloaderProps> = ({
  onComplete,
  durationMs = 7000,
}) => {
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFade(true);
      setTimeout(() => {
        onComplete();
      }, 700);
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1e488f] text-white transition-opacity duration-700 ease-in-out select-none ${
        fade ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center justify-center gap-8 -mt-8 animate-in fade-in duration-500">
        {/* CIT Logo Banner (Emblem + Text) */}
        <div className="flex items-center gap-5">
          {/* Circular CIT Seal */}
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white p-2 flex items-center justify-center shadow-2xl border-4 border-amber-400">
            <img
              src="https://cit.edu.in/themes/img/cit-fav-logo.png"
              alt="CIT Emblem"
              className="w-full h-full object-contain"
            />
          </div>

          {/* CIT Header Text */}
          <div className="text-left font-sans">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-md leading-tight">
              Coimbatore
            </h1>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-md leading-tight">
              Institute of
            </h1>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-md leading-tight">
              Technology
            </h1>
            <p className="text-xs sm:text-sm text-amber-200 font-medium tracking-wide mt-1">
              Civil Aerodrome, Coimbatore
            </p>
          </div>
        </div>

        {/* Loading Indicator */}
        <div className="flex items-center gap-3 mt-4">
          {/* Glowing Animated Yellow Dot */}
          <div className="relative flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_15px_#f59e0b] animate-ping opacity-75" />
            <div className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b] absolute" />
          </div>

          <span className="text-xl font-bold tracking-wider text-slate-100">
            Loading...
          </span>
        </div>
      </div>
    </div>
  );
};
