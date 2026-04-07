import { Header } from './Header';

interface DoctorLayoutProps {
  activePage: string;
  children: React.ReactNode;
}

export function DoctorLayout({ activePage, children }: DoctorLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]">
      <Header />
      <main className="pt-20">
        {children}
      </main>
    </div>
  );
}
