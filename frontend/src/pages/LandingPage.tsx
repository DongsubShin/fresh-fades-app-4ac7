import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../services/api/booking.service';
import { Scissors, Clock, Users, Star } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { data: services } = useQuery({
    queryKey: ['services'],
    queryFn: bookingService.getServices
  });

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-sm font-bold mb-4 uppercase tracking-wider">
                Precision & Style
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Elevate Your Look with <span className="text-[#ED1C24]">Fresh Fades</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Experience the ultimate grooming service where tradition meets modern style. 
                Our expert barbers are dedicated to providing the sharpest cuts and the finest service in town.
              </p>
              <div className="flex flex-wrap gap-4">
                <button className="bg-[#ED1C24] text-white px-8 py-4 rounded-xl font-bold hover:bg-opacity-90 transition-all shadow-lg cursor-pointer">
                  Book Appointment
                </button>
                <button className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all cursor-pointer">
                  Join Walk-in Queue
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-slate-200 overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800" 
                  alt="Barbershop Interior" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Our Premium Services</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Choose from our range of professional grooming services tailored to your needs.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {services?.map((service) => (
              <div key={service.id} className="p-8 rounded-2xl border border-slate-100 hover:border-[#ED1C24] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-6 group-hover:bg-[#ED1C24] group-hover:text-white transition-colors">
                  <Scissors size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">{service.name}</h3>
                <p className="text-slate-600 mb-4">{service.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-[#ED1C24]">${service.price}</span>
                  <span className="text-sm text-slate-400">{service.duration} mins</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};