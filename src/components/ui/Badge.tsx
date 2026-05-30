import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'premium';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#4D7CFF]/20 text-[#4D7CFF] border-[#4D7CFF]/30';
      case 'success':
        return 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/30';
      case 'warning':
        return 'bg-yellow-400/20 text-yellow-400 border-yellow-400/30';
      case 'danger':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'premium':
        return 'bg-gradient-to-r from-[#FFD700]/20 to-[#FFA500]/20 text-[#FFD700] border-[#FFD700]/30 shadow-[0_0_10px_rgba(255,215,0,0.2)]';
      case 'secondary':
      default:
        return 'bg-white/10 text-[#A9B2D0] border-white/10';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm': return 'text-[9px] px-1.5 py-0.5';
      case 'md':
      default: return 'text-[11px] px-2.5 py-0.5';
    }
  };

  return (
    <span 
      className={`
        inline-flex items-center justify-center font-bold uppercase tracking-wider rounded-full border
        ${getVariantStyles()}
        ${getSizeStyles()}
        ${className}
      `}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
