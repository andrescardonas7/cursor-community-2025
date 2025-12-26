'use client';

import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useInView } from 'framer-motion';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

// Dynamically import Globe to avoid SSR issues with Three.js
import type { GlobeMethods } from 'react-globe.gl';
import type { MutableRefObject } from 'react';

const Globe = dynamic(async () => {
  const mod = await import('react-globe.gl');
  const GlobeImpl = mod.default;

  type GlobeProps = import('react').ComponentProps<typeof GlobeImpl>;

  const GlobeWithRef = forwardRef<GlobeMethods, GlobeProps>((props, ref) => (
    <GlobeImpl {...props} ref={ref as MutableRefObject<GlobeMethods | undefined>} />
  ));
  GlobeWithRef.displayName = 'GlobeWithRef';

  return GlobeWithRef;
}, {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] flex items-center justify-center">
      <div className="text-white/60 text-lg">Loading globe...</div>
    </div>
  ),
});

interface GeoEvent {
  id: string;
  event: string;
  date: string;
  registered: number;
  topics: string;
}

interface GeoData {
  city: string;
  country: string;
  lat: number;
  lng: number;
  total_registered: number;
  events: GeoEvent[];
}

// Custom tooltip component
function GlobeTooltip({ data }: { data: GeoData | null }) {
  if (!data) return null;

  return (
    <div className="bg-background/95 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 shadow-2xl min-w-[200px]">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
        <span className="text-white font-semibold">{data.city}</span>
      </div>
      <p className="text-white/80 text-sm mb-2">{data.country}</p>
      <div className="flex items-center justify-between border-t border-white/10 pt-2">
        <span className="text-white text-xs">Registered</span>
        <span className="text-accent-cyan font-bold text-lg">
          {data.total_registered.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-white text-xs">Events</span>
        <span className="text-white text-sm">{data.events.length}</span>
      </div>
    </div>
  );
}

export function ImpactGlobeSection() {
  const [globeApi, setGlobeApi] = useState<GlobeMethods | null>(null);
  const [geoData, setGeoData] = useState<GeoData[]>([]);
  const [hoveredPoint, setHoveredPoint] = useState<GeoData | null>(null);
  const [isClient, setIsClient] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-15% 0px' });

  const handleGlobeRef = useCallback((instance: GlobeMethods | null) => {
    setGlobeApi(instance);
  }, []);

  // Load geo data
  useEffect(() => {
    setIsClient(true);
    fetch('/api/geo-data')
      .then((res) => res.json())
      .then((data: GeoData[]) => {
        // Filter out virtual events and those without coordinates
        const filtered = data.filter(
          (d) =>
            d.city.toLowerCase() !== 'virtual' &&
            d.country.toLowerCase() !== 'virtual' &&
            d.lat !== 0 &&
            d.lng !== 0 &&
            d.total_registered > 0
        );
        setGeoData(filtered);
      })
      .catch(() => {
        // Silently handle geo data fetch errors
      });
  }, []);

  // Auto-rotate the globe
  useEffect(() => {
    if (!globeApi) return;

    // Set initial view
    globeApi.pointOfView({ lat: 20, lng: 0, altitude: 2.2 });

    // Enable auto-rotation
    const controls = globeApi.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
  }, [globeApi]);

  // Calculate point sizes based on registered count
  const maxRegistered = Math.max(...geoData.map((d) => d.total_registered), 1);

  const getPointAltitude = useCallback(
    (d: object) => {
      const data = d as GeoData;
      // Height from 0.01 to 0.15 based on registered
      return 0.01 + (data.total_registered / maxRegistered) * 0.14;
    },
    [maxRegistered]
  );

  const getPointRadius = useCallback(
    (d: object) => {
      const data = d as GeoData;
      // Radius from 0.3 to 1.5 based on registered
      return 0.3 + (data.total_registered / maxRegistered) * 1.2;
    },
    [maxRegistered]
  );

  const handlePointHover = useCallback(
    (point: object | null) => {
      if (point) {
        setHoveredPoint(point as GeoData);
      } else {
        setHoveredPoint(null);
      }
    },
    []
  );

  const shouldAnimate = inView && isClient;

  return (
    <section
      ref={sectionRef}
      className="section-fullscreen relative py-10 px-4 overflow-hidden bg-background"
    >
      {/* Background effects */}
      <div className="absolute inset-0 dot-grid-bg opacity-15" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_70%)]" />

      <div className="max-w-7xl mx-auto relative z-10 h-full w-full flex flex-col">
        {/* Header - left aligned like other sections */}
        <motion.div
          className="flex-shrink-0 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.p
            className="text-[#EDECEC]/60 text-sm tracking-[0.25em] uppercase"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <TypewriterText
              text="GLOBAL IMPACT"
              start={shouldAnimate}
              speedMs={34}
              varianceMs={10}
              caret={false}
            />
          </motion.p>

          <motion.h2
            className="text-[#EDECEC] text-2xl md:text-4xl font-bold mt-2"
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TypewriterText
              text="The community gathered across the world."
              start={shouldAnimate}
              delayMs={120}
              speedMs={42}
              varianceMs={14}
              punctuationPauseMs={220}
              caret={false}
            />
          </motion.h2>

          <motion.p
            className="text-[#EDECEC]/50 text-lg md:text-xl mt-2 max-w-2xl"
            initial={{ x: -25, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <TypewriterText
              text="Every light represents a city. The brighter the glow, the larger the impact."
              start={shouldAnimate}
              delayMs={600}
              speedMs={38}
              varianceMs={12}
              punctuationPauseMs={240}
              caret={false}
            />
          </motion.p>
        </motion.div>

        <ScrollReveal delay={0.2}>
          <div className="relative w-full h-[600px] rounded-2xl overflow-hidden glass-card">
            {/* Stars background */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage: `radial-gradient(1px 1px at 20px 30px, white, transparent),
                                  radial-gradient(1px 1px at 40px 70px, white, transparent),
                                  radial-gradient(1px 1px at 50px 160px, white, transparent),
                                  radial-gradient(1px 1px at 90px 40px, white, transparent),
                                  radial-gradient(1px 1px at 130px 80px, white, transparent),
                                  radial-gradient(1px 1px at 160px 120px, white, transparent),
                                  radial-gradient(1.5px 1.5px at 200px 50px, rgba(0,212,255,0.5), transparent),
                                  radial-gradient(1px 1px at 250px 100px, white, transparent),
                                  radial-gradient(1px 1px at 300px 60px, white, transparent),
                                  radial-gradient(1.5px 1.5px at 350px 140px, rgba(168,85,247,0.5), transparent)`,
                backgroundSize: '400px 200px',
              }}
            />

            <Globe
              ref={handleGlobeRef}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              showAtmosphere={true}
              atmosphereColor="#00d4ff"
              atmosphereAltitude={0.15}
              pointsData={geoData}
              pointLat={(d) => (d as GeoData).lat}
              pointLng={(d) => (d as GeoData).lng}
              pointAltitude={getPointAltitude}
              pointRadius={getPointRadius}
              pointColor={() => '#00d4ff'}
              pointsMerge={false}
              pointResolution={12}
              onPointHover={handlePointHover}
              width={typeof window !== 'undefined' ? Math.min(window.innerWidth - 32, 1200) : 1000}
              height={600}
            />

            {/* Tooltip - shows in corner when hovering */}
            {hoveredPoint && (
              <div className="absolute top-4 right-4 z-50 pointer-events-none">
                <GlobeTooltip data={hoveredPoint} />
              </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent-cyan" />
                <span className="text-white">Event Location</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-accent-cyan/30 border border-accent-cyan/50" />
                <span className="text-white">Higher Impact</span>
              </div>
            </div>

            {/* Glow overlay for dramatic effect */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_40%,rgba(20,18,11,0.8)_100%)]" />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
