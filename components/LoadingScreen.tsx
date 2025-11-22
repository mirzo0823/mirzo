import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  message: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
        <div className="relative bg-gray-800 p-4 rounded-full border border-gray-700 shadow-2xl">
          <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          AI Ishlamoqda...
        </h3>
        <p className="text-gray-400 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          {message}
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;
