import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import Providers from '@/components/Providers';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['600', '700'],
});

export const metadata = {
  title: 'CakeLuv | Artisanal Cakes & Sweet Celebrations',
  description:
    'Beautifully crafted artisanal cakes for birthdays, weddings, and everyday sweet moments — baked fresh with love.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#FDF9F6] text-[#1F191A] selection:bg-[#F45D7E]/20 selection:text-[#1F191A]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
