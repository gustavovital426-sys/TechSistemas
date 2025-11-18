
import React, { useState } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { LogOut, Wifi, WifiOff, Upload, User, Menu } from 'lucide-react';
import { SUPER_ADMIN_DRIVER } from '../constants';

const Header: React.FC = () => {
  const { logo, setLogo, currentUser, logout, isOnline } = useAppStore();
  
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && typeof event.target.result === 'string') {
          setLogo(event.target.result);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  return (
    <header className="bg-white shadow-md p-4 flex justify-between items-center sticky top-0 z-10 w-full">
      <div className="flex items-center space-x-4">
        {logo ? (
          <img src={logo} alt="Logo" className="h-10 w-10 object-contain bg-teltex-blue-dark rounded-full p-1" />
        ) : (
          <div className="h-10 w-10 bg-teltex-blue-dark rounded-full flex items-center justify-center text-white font-bold text-lg">
            TDC
          </div>
        )}
        <h1 className="text-xl md:text-2xl font-bold text-teltex-blue-dark">
          <span className="hidden sm:inline">Teltex Drive Control</span>
          <span className="sm:hidden">TDC</span>
        </h1>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <div className="flex items-center space-x-2 bg-gray-100 px-3 py-1.5 rounded-full">
          <User className="h-5 w-5 text-gray-600"/>
          <span className="text-sm font-medium text-gray-800 hidden md:inline">{currentUser}</span>
        </div>
        
        {isOnline ? (
          <div title="Online" className="flex items-center space-x-1 text-green-600">
            <Wifi className="h-5 w-5" />
            <span className="text-xs font-semibold hidden lg:inline">Online</span>
          </div>
        ) : (
          <div title="Offline" className="flex items-center space-x-1 text-red-600">
            <WifiOff className="h-5 w-5" />
            <span className="text-xs font-semibold hidden lg:inline">Offline</span>
          </div>
        )}

        {currentUser === SUPER_ADMIN_DRIVER && (
          <label htmlFor="logo-upload" className="cursor-pointer p-2 rounded-full hover:bg-gray-200 transition-colors">
            <Upload className="h-5 w-5 text-gray-600" />
            <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        )}
        
        <button
          onClick={logout}
          className="flex items-center space-x-2 p-2 rounded-full hover:bg-red-100 transition-colors text-red-600"
          title="Trocar Condutor"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};

export default Header;
