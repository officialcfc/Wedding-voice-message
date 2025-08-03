import { HeroSection } from "@/components/hero-section";
import { useEffect } from "react";
import { Link } from "wouter";

export default function Home() {
  useEffect(() => {
    // Load confetti library
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <HeroSection />
      
      {/* Admin Link - visible footer */}
      <div className="fixed bottom-4 right-4 z-50">
        <Link href="/admin">
          <button className="text-sm bg-gray-800 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors shadow-lg cursor-pointer border-0">
            View Messages (Admin)
          </button>
        </Link>
      </div>
    </div>
  );
}
