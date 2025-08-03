import { useState, useEffect } from "react";
import { RecordingInterface } from "./recording-interface";

const weddingImages = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
  "https://images.unsplash.com/photo-1537633552985-df8429e8048b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
  "https://pixabay.com/get/g67b991c7258b7d905484ca95e7de6fd6defa8c024a909c9c946b13c38f534e0dde116c94e980412e82a9ffa42cba4abc99264c1a48c1f0cd0c95b96040647bc9_1280.jpg"
];

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % weddingImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-screen overflow-hidden">
      {/* Background Carousel */}
      <div className="absolute inset-0 z-0">
        <div className="relative w-full h-full">
          {weddingImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={image}
                alt={`Wedding image ${index + 1}`}
                className="w-full h-full object-cover brightness-50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-30 z-10"></div>
      
      {/* Main Content */}
      <div className="relative z-20 h-full flex items-center justify-center px-4">
        <div className="text-center text-white max-w-xl mx-auto">
          <p className="text-sm md:text-base mb-3 font-light tracking-wide opacity-90">
            Send a heartfelt voice message to...
          </p>
          
          <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold mb-6 leading-tight">
            <span>Oluwatobiloba</span>
            <br />
            <span className="text-wedding-gold text-xl md:text-2xl lg:text-3xl">&</span>
            <br />
            <span>Innocent</span>
          </h1>

          <RecordingInterface />
        </div>
      </div>
    </div>
  );
}
