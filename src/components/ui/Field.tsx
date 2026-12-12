import React from 'react';

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function InputField({ label, className = '', ...rest }: FieldProps) {
  return (
    <div>
      {label && (
        <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder-[#57534E]/60 dark:placeholder-[#B8AFA4]/60 focus:outline-none focus:border-[#9A5B25] dark:focus:border-[#D48C46] transition-colors ${className}`}
        {...rest}
      />
    </div>
  );
}

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function TextareaField({ label, className = '', ...rest }: TextareaFieldProps) {
  return (
    <div>
      {label && (
        <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
          {label}
        </label>
      )}
      <textarea
        className={`w-full rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-[#F5EFE6] placeholder-[#57534E]/60 dark:placeholder-[#B8AFA4]/60 focus:outline-none focus:border-[#9A5B25] dark:focus:border-[#D48C46] transition-colors ${className}`}
        {...rest}
      />
    </div>
  );
}
