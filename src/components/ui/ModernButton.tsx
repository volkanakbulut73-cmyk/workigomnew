import React from 'react';

interface ModernButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
}

export const ModernButton: React.FC<ModernButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  isLoading,
  className = '',
  disabled,
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-gradient-to-r from-[#4D7CFF] to-[#7A5CFF] text-white shadow-[0_4px_15px_rgba(77,124,255,0.4)] hover:shadow-[0_6px_20px_rgba(77,124,255,0.6)] hover:-translate-y-0.5 hover:from-[#5b86ff] hover:to-[#8a6eff] border-none';
      case 'secondary':
        return 'bg-white/10 text-white hover:bg-white/20 border border-white/5 backdrop-blur-md shadow-[0_0_15px_rgba(77,124,255,0.15)]';
      case 'accent':
        return 'bg-[#00FF88]/10 text-[#00FF88] border border-[#00FF88]/30 hover:bg-[#00FF88]/20 hover:shadow-[0_0_15px_rgba(0,255,136,0.3)]';
      case 'danger':
        return 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]';
      case 'ghost':
        return 'bg-transparent text-[#A9B2D0] hover:text-white hover:bg-white/5 border-none';
      default:
        return 'bg-white/10 text-white';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-xs rounded-lg';
      case 'lg':
        return 'px-6 py-3 text-base rounded-2xl';
      case 'md':
      default:
        return 'px-4 py-2.5 text-sm rounded-xl';
    }
  };

  const isDisabled = disabled || isLoading;

  return (
    <button
      className={`
        inline-flex items-center justify-center font-semibold transition-all duration-300
        ${fullWidth ? 'w-full' : ''}
        ${getVariantStyles()}
        ${getSizeStyles()}
        ${isDisabled ? 'opacity-50 cursor-not-allowed transform-none shadow-none' : 'active:scale-95'}
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : leftIcon && (
        <span className="mr-2">{leftIcon}</span>
      )}
      {children}
      {rightIcon && !isLoading && <span className="ml-2">{rightIcon}</span>}
    </button>
  );
};

export default ModernButton;
