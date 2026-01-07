import { useState, type ReactNode, useEffect } from 'react';

type Feature = {
  icon: ReactNode;
  title: string;
  description: string;
};

type AboutSectionProps = {
  features: Feature[];
};

export default function AboutSection({ features }: AboutSectionProps) {
  const [, setActiveFeature] = useState(0);
  const [visibleFeatures, setVisibleFeatures] = useState<boolean[]>(() =>
    features.map(() => false)
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            setVisibleFeatures((prev) => {
              const newState = [...prev];
              newState[index] = true;
              return newState;
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.feature-card').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [features]);

  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center fade-in">
          <p className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold leading-8 tracking-tight text-gray-900">
            Platform Manajemen Event Terintegrasi
          </p>
          <p className="mt-4 max-w-2xl text-base text-gray-600 lg:mx-auto">
            NeoWest menyederhanakan proses pengelolaan event dari publikasi, pendaftaran, hingga monitoring partisipasi dan sertifikasi.
          </p>
        </div>

        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                data-index={index}
                className={`
                  feature-card bg-white p-8 rounded-xl shadow-md transition-all duration-500 transform
                  ${visibleFeatures[index] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
                  hover:shadow-lg hover:-translate-y-2
                `}
                onMouseEnter={() => setActiveFeature(index)}
              >
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#4B3483] text-white transition-transform duration-300 transform hover:scale-110">
                  {feature.icon}
                </div>
                <h3 className="mt-5 text-lg leading-6 font-medium text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-base text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
