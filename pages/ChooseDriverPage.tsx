
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { DRIVERS, DRIVERS_WITH_PASSWORD, PASSWORD } from '../constants';
import { Car, Lock } from 'lucide-react';

const ChooseDriverPage: React.FC = () => {
  const { login, logo } = useAppStore();
  const [selectedDriver, setSelectedDriver] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);

  useEffect(() => {
    setNeedsPassword(DRIVERS_WITH_PASSWORD.includes(selectedDriver));
    setPassword('');
    setError('');
  }, [selectedDriver]);

  const handleAccess = () => {
    if (!selectedDriver) {
      setError('Por favor, selecione um condutor.');
      return;
    }

    if (needsPassword && password !== PASSWORD) {
      setError('Senha incorreta.');
      return;
    }

    setError('');
    login(selectedDriver);
  };

  return (
    <div className="min-h-screen bg-teltex-blue-dark flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-6">
        <div className="text-center">
          {logo ? (
            <img src={logo} alt="Logo" className="mx-auto h-20 w-20 object-contain bg-teltex-blue-dark rounded-full p-2 mb-4" />
          ) : (
            <div className="mx-auto h-20 w-20 bg-teltex-blue-dark rounded-full flex items-center justify-center text-white font-bold text-4xl mb-4">
                TDC
            </div>
          )}
          <h1 className="text-3xl font-bold text-teltex-blue-dark">Teltex Drive Control</h1>
          <p className="text-gray-500 mt-2">Selecione o condutor para iniciar</p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="driver" className="sr-only">Condutor</label>
            <div className="relative">
              <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                id="driver"
                value={selectedDriver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-teltex-blue focus:border-teltex-blue appearance-none"
              >
                <option value="">Escolher Condutor...</option>
                {DRIVERS.map((driver) => (
                  <option key={driver} value={driver}>
                    {driver}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {needsPassword && (
            <div className="animate-fade-in">
              <label htmlFor="password" className="sr-only">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Senha"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-teltex-blue focus:border-teltex-blue"
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        </div>

        <button
          onClick={handleAccess}
          className="w-full bg-teltex-blue hover:bg-teltex-blue-dark text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105"
        >
          Acessar
        </button>
      </div>
    </div>
  );
};

export default ChooseDriverPage;
