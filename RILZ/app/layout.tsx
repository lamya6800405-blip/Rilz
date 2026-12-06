import type { Metadata } from 'next';
import './globals.css';
import { AtelierCursor } from '@/components/AtelierCursor';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'RILZ — AI Women\'s Fashion Marketplace & Store Builder',
  description:
    'Multi-store women\'s fashion marketplace, independent boutique creator, 3D couture showcase, and personalized AI stylist in Arabic, English, and French.',
  openGraph: {
    title: 'RILZ — AI Women\'s Fashion Marketplace & Store Builder',
    description:
      'Discover independent women\'s fashion boutiques, create your own store, and explore interactive 3D couture with RILZ.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RILZ — AI Women\'s Fashion Marketplace & Store Builder',
    description:
      'Discover independent women\'s fashion boutiques, create your own store, and explore interactive 3D couture with RILZ.',
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var raw = window.localStorage.getItem('rilz_platform_state_v1');
    var parsed = raw ? JSON.parse(raw) : null;
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = parsed && (parsed.theme === 'dark' || parsed.theme === 'light') ? parsed.theme : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    if (parsed && (parsed.language === 'ar' || parsed.language === 'en' || parsed.language === 'fr')) {
      document.documentElement.lang = parsed.language;
      document.documentElement.dir = parsed.language === 'ar' ? 'rtl' : 'ltr';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen antialiased bg-[var(--color-background)] text-[var(--color-text-primary)] selection:bg-[var(--color-selected)] selection:text-[var(--color-ink-on-pink)]"
      >
        <AtelierCursor />
        <TooltipProvider delay={240}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
