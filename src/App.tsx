import React, { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { BandDataProvider } from './context/BandDataContext';
import { SoundwaveCanvas } from './components/SoundwaveCanvas';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { RhythmsSection } from './components/RhythmsSection';
import { AudioPreview } from './components/AudioPreview';
import { SetlistExplorer } from './components/SetlistExplorer';
import { TourDates } from './components/TourDates';
import { MediaGallery } from './components/MediaGallery';
import { BookingCalculator } from './components/BookingCalculator';
import { QAMural } from './components/QAMural';
import { Testimonials } from './components/Testimonials';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

// Carregamento sob demanda: o código do painel administrativo só é baixado na rota /admin
const AdminPage = lazy(() =>
  import('./admin/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

function isAdminPath(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin';
}

export const App: React.FC = () => {
  if (isAdminPath()) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-storm-950 flex items-center justify-center text-cyan-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    );
  }

  return (
    <BandDataProvider>
      <div className="relative min-h-screen bg-storm-950 text-slate-100 selection:bg-storm-cyan selection:text-storm-950">
        {/* Background Animated Soundwave / Electric Aura Canvas */}
        <SoundwaveCanvas />

        {/* Sticky Navigation */}
        <Navbar />

        {/* Main Content Sections */}
        <main className="relative z-10">
          {/* High-Voltage Hero Section */}
          <Hero />

          {/* Story & Essence: Matheus Azevedo & Stormprojekt */}
          <About />

          {/* Musical Diversity: Rock, Jazz, Blues, Fusion */}
          <RhythmsSection />

          {/* Audio Console Preview Simulator */}
          <AudioPreview />

          {/* Dynamic Setlist & Repertoire Explorer */}
          <SetlistExplorer />

          {/* Live Tour Dates & Upcoming Band Actions */}
          <TourDates />

          {/* Instagram Actions, Uploaded Show Videos & Media Gallery */}
          <MediaGallery />

          {/* Interactive Booking & Quote Calculator */}
          <BookingCalculator />

          {/* Client & Fan Q&A Mural + Official FAQ */}
          <QAMural />

          {/* Verified Testimonials */}
          <Testimonials />
        </main>

        {/* Footer */}
        <Footer />

        {/* Floating Direct WhatsApp Action */}
        <FloatingWhatsApp />
      </div>
    </BandDataProvider>
  );
};

export default App;
