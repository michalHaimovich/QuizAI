import React from 'react';
import { Navbar } from '../components/common/navbar';
import { HeroSection } from '../components/Home/HeroSection';
import { InfoSection } from '../components/Home/infoSection';
import { StatsSection } from '../components/Home/StateSection';
import { ResearchSection } from '../components/Home/ResearchSection';
import { TestimonialsSection } from '../components/Home/TestimonialsSection';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white font-sans" dir="rtl">
      <Navbar />
      <main>
        {/* 1. Hero area with call to action */}
        <HeroSection />
        
        {/* 2. How it works with illustration */}
        <InfoSection />

        {/* 3. Numbers and Data */}
        <StatsSection />

        {/* 4. The Science / Research */}
        <ResearchSection />

        {/* 5. References and Testimonials */}
        <TestimonialsSection />
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 text-center mt-auto border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <p className="font-bold text-xl text-white mb-4 md:mb-0">QuizAI</p>
          <p>© {new Date().getFullYear()} כל הזכויות שמורות. נבנה על מנת להפוך את הלמידה לחכמה יותר.</p>
        </div>
      </footer>
    </div>
  );
};