import { Inter } from "next/font/google";
import '@/index.css';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
import Providers from './Providers';
import StripInjectedAttrs from './StripInjectedAttrs';
import CriticalTheme from '@/components/common/CriticalTheme';

export const metadata = {
  title: {
    default: 'MBK Carrierz | Professional Training & Placement Portal',
    template: '%s | MBK Carrierz'
  },
  description: 'Master Carrier Management System & Professional Skill Development Platform. Empowering trainers and students in Salem, Tamil Nadu.',
  keywords: ['MBK Technology', 'Skill Development', 'Trainer Onboarding', 'Career Guidance', 'Salem Training', 'Professional Courses'],
  authors: [{ name: 'MBK Technology Team' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
  themeColor: '#0c2438',
  alternates: {
    canonical: 'https://mbktechnologies.info',
  },
  openGraph: {
    title: 'MBK Carrierz - Skills to Success',
    description: 'Empowering future professionals through industry-aligned training and placement solutions.',
    url: 'https://mbktechnologies.info',
    siteName: 'MBK Carrierz',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MBK Carrierz',
    description: 'Empowering future professionals through industry-aligned training.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <head>
        <link rel="icon" type="image/png" sizes="64x64" href="/logos/mbkz-64.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/logos/mbkz-180.png" />
      </head>
      <body suppressHydrationWarning>
        <CriticalTheme />
        <StripInjectedAttrs />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
