import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
};

const buttonBaseClasses = `
  rounded-xl
  px-5
  py-3
  font-semibold
  focus-visible:ring-2
  focus-visible:ring-offset-2
  min-h-[44px]
  transition
  active:scale-95
  disabled:opacity-50
  disabled:pointer-events-none
`;

const buttonVariantClasses = {
  primary:
    'bg-accent text-on-accent hover:bg-accent/90',
  secondary:
    'bg-surface text-foreground border border-border hover:bg-surface/80',
  ghost: 'bg-transparent text-foreground hover:bg-accent/10',
  danger: 'bg-danger text-white hover:bg-danger/90',
};

const variantBorderClasses = {
  primary: '',
  secondary: 'border',
  ghost: '',
  danger: '',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className,
  onClick,
  ...props
}: ButtonProps) => {
  const sizeClasses = size === 'sm'
    ? 'px-3 py-2 text-sm rounded-lg'
    : size === 'lg'
    ? 'px-6 py-4 text-lg rounded-2xl'
    : 'px-5 py-3';

  const variantClass = buttonVariantClasses[variant as ButtonVariant];
  const borderClass = variantBorderClasses[variant as ButtonVariant];

  return (
    <button
      className={`
        ${buttonBaseClasses}
        ${sizeClasses}
        ${variantClass}
        ${borderClass}
        ${className}
      `}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

Button.displayName = 'Button';