import React from 'react';

const NepalLogo = ({ variant = 'default', size = 'md' }) => {
  const isWhite = variant === 'white';
  const heightClass =
    size === 'lg'
      ? 'h-12 sm:h-14'
      : size === 'sm'
      ? 'h-8 sm:h-9'
      : 'h-10 sm:h-11';

  return (
    <div
      className={`inline-flex items-center select-none ${
        isWhite ? 'bg-white rounded-xl px-2.5 py-1 shadow-sm' : ''
      }`}
    >
      <img
        src="/logo.png"
        alt="Nepal On Wheels — Car Rental & Vehicle Booking in Nepal"
        className={`${heightClass} w-auto object-contain`}
        decoding="async"
      />
    </div>
  );
};

export default NepalLogo;
