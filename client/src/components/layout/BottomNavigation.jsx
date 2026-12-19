import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Car, Phone } from 'lucide-react';
import WhatsAppIcon from '../common/WhatsAppIcon';

const WHATSAPP_URL =
  'https://wa.me/9779815769007?text=Hello%20Nepal%20On%20Wheel%2C%20I%20would%20like%20to%20inquire%20about%20renting%20a%20car.';

const BottomNavigation = () => {
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/cars', label: 'Cars', icon: Car },
    { to: '/contact', label: 'Contact', icon: Phone },
  ];

  return (
    <div className="sticky bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-2 pb-safe px-3 shadow-lg">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.to ||
            (item.to === '/' && (location.pathname === '/home' || location.pathname === ''));

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative ${
                isActive
                  ? 'text-[#0755C9] font-bold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4px]' : 'stroke-[1.8px]'}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 ${isActive ? 'font-bold text-[#0755C9]' : 'font-medium'}`}>
                {item.label}
              </span>
            </NavLink>
          );
        })}

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-emerald-600 hover:text-emerald-700 transition-all"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span className="text-[11px] mt-1 font-bold">WhatsApp</span>
        </a>
      </div>
    </div>
  );
};

export default BottomNavigation;
