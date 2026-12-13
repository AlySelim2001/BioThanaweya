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
  min-h-[44px]
  transition
  active:scale-95
  disabled:opacity-50
  disabled:pointer-events-none
  focus-visible:outline
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[var(--accent-cyan)]
`;

const buttonVariantClasses = {
  primary:
    'bg-[var(--accent-cyan)] text-[var(--bg-primary)] hover:opacity-90 active:opacity-80',
  secondary:
    'bg-[var(--bg-secondary)] text-[var(--fg-primary)] border border-[var(--border-bright)] hover:bg-[var(--bg-tertiary)]',
  ghost:
    'bg-transparent text-[var(--fg-primary)] hover:bg-[var(--accent-cyan-dim)]',
  danger:
    'bg-red-600 text-white hover:bg-red-500 active:bg-red-700',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className,
  onClick,
  ...props
}: ButtonProps) => {
  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-2 text-sm rounded-lg'
      : size === 'lg'
      ? 'px-6 py-4 text-lg rounded-2xl'
      : 'px-5 py-3';

  const variantClass = buttonVariantClasses[variant as ButtonVariant];

  return (
    <button
      className={`
        ${buttonBaseClasses}
        ${sizeClasses}
        ${variantClass}
        ${className ?? ''}
      `}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

Button.displayName = 'Button';