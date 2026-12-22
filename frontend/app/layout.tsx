import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import { FloatingAssistant } from '@/components/assistant/floating-assistant';
import './globals.css';

export const metadata: Metadata = {
  title: 'ezAAS Agent - Asset Administration Shell 검증 플랫폼',
  description: 'AAS 메타모델, 템플릿, 인스턴스 검증과 AI Assistant',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <FloatingAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}
