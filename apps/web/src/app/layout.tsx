import type { Metadata } from 'next';
import './globals.css';
import './seek.css';
import { ThemeProvider } from '@/components/theme/ThemeProvider';

export const metadata: Metadata = {
  title: 'Seekr — Intelligent Knowledge Search',
  description: 'Source-linked answers and smart document discovery powered by hybrid search.',
  icons: {
    icon: '/seekr-icon.png',
    shortcut: '/seekr-icon.png',
    apple: '/seekr-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Declare both light and dark scheme support for browser native UI */}
        <meta name="color-scheme" content="light dark" />
        {/* Inline FOUC prevention script executing before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('seekr-theme') || localStorage.getItem('color-scheme');
                  var meta = document.querySelector('meta[name="color-scheme"]');
                  var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                    if (meta) meta.content = 'dark';
                  } else {
                    document.documentElement.classList.add('light');
                    document.documentElement.classList.remove('dark');
                    if (meta) meta.content = 'light';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased selection:bg-blue-600 selection:text-white transition-colors duration-200">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
