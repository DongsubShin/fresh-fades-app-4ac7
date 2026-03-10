import React from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';

export const Navbar: React.FC = () => {
  return (
    <nav className="fixed top-0 w-full bg-white border-b border-slate-100 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-slate-900">
              Fresh <span className="text-[#ED1C24]">Fades</span>
            </Link>
          </div>
          <div className="hidden md:flex space-x-8 items-center">
            <a href="#home" className="text-slate-800 hover:text-[#ED1C24] font-medium transition-colors">Home</a>
            <a href="#services" className="text-slate-800 hover:text-[#ED1C24] font-medium transition-colors">Services</a>
            <a href="#queue" className="text-slate-800 hover:text-[#ED1C24] font-medium transition-colors">Walk-In Queue</a>
            <Link to="/book" className="bg-[#ED1C24] text-white px-5 py-2 rounded-md font-medium hover:bg-opacity-90 transition-all shadow-sm">
              Book Now
            </Link>
          </div>
          <div className="md:hidden">
            <button className="text-slate-800 cursor-pointer">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};