
import React, { ReactNode } from 'react';
import Header from './Header';
import { useAppStore } from '../hooks/useAppStore';
import { Home, PlusCircle, Car, Fuel, BarChart, History } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { setPage, page, currentUser } = useAppStore();

  const navItems = [
    { name: 'Meus Registros', icon: Home, page: 'MEUS_REGISTROS' },
    { name: 'Reg. Viagem', icon: Car, page: 'REGISTRO_VIAGEM' },
    { name: 'Reg. Abastecimento', icon: Fuel, page: 'REGISTRO_ABASTECIMENTO' },
  ];

  if (currentUser && ['GUSTAVO VITAL', 'CARLOS BRITTO'].includes(currentUser)) {
    navItems.push({ name: 'Dashboard', icon: BarChart, page: 'DASHBOARD' });
    navItems.push({ name: 'Histórico', icon: History, page: 'HISTORICO' });
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <nav className="bg-teltex-blue-dark text-white w-full md:w-64 p-4 flex flex-col shrink-0">
        <div className="hidden md:block">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setPage(item.page as any)}
              className={`w-full text-left p-3 rounded-lg flex items-center space-x-3 transition-colors duration-200 ${
                page === item.page ? 'bg-teltex-blue text-white' : 'hover:bg-teltex-blue/50'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-teltex-blue-dark text-white border-t border-gray-700 flex justify-around">
        {navItems.map((item) => (
          <button
            key={item.name}
            onClick={() => setPage(item.page as any)}
            className={`flex flex-col items-center justify-center p-2 w-full transition-colors duration-200 ${
              page === item.page ? 'bg-teltex-blue text-white' : ''
            }`}
          >
            <item.icon className="h-6 w-6 mb-1" />
            <span className="text-xs">{item.name}</span>
          </button>
        ))}
      </div>
       {/* Spacer for bottom nav */}
      <div className="md:hidden h-20" />
    </div>
  );
};

export default Layout;
