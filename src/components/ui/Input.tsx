import React from 'react';
import { clsx } from 'clsx';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  error?: string;
  helperText?: string;
  suffix?: React.ReactNode;
  prefix?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, suffix, prefix, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
            {label}
            {props.required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {prefix && (
            <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center justify-center">
              {prefix}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={clsx(
              'w-full rounded-lg border bg-white text-slate-900 text-sm px-3.5 py-2.5 transition duration-150 outline-none',
              'focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600',
              prefix ? 'pl-9' : '',
              suffix ? 'pr-12' : '',
              error
                ? 'border-rose-400 text-rose-900 focus:ring-rose-500/20 focus:border-rose-500'
                : 'border-slate-300 hover:border-slate-400',
              props.disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200' : '',
              className
            )}
            {...props}
          />
          {suffix && (
            <div className="absolute right-3 text-xs font-medium text-slate-500 pointer-events-none bg-slate-100 px-2 py-1 rounded">
              {suffix}
            </div>
          )}
        </div>
        {error ? (
          <p className="mt-1 text-xs text-rose-600 font-medium flex items-center gap-1">
            <span>•</span> {error}
          </p>
        ) : helperText ? (
          <p className="mt-1 text-xs text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
