import '@fontsource/inter-tight/latin-300.css';
import '@fontsource/inter-tight/latin-400.css';
import '@fontsource/inter-tight/latin-500.css';
import '@fontsource/inter-tight/latin-800.css';
import '@fontsource/inter-tight/latin-900.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/mrs-saint-delafield/latin-400.css';
import '../styles.css';

export const metadata = {
  title: 'Khalid Saifullah — Software Engineer',
  description: 'Khalid Saifullah — founder of SeloraX and full-stack software engineer. AI agents, commerce, web and mobile apps, from Dhaka, Bangladesh.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0d24',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* browser extensions (e.g. ColorZilla) add attributes to <body> before React loads */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
