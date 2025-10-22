import { ArtisanPage } from '@/components/artisan-page';
import { Header } from '@/components/header';

export default function Home() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Header />
      <div className="flex-1 overflow-auto">
        <ArtisanPage />
      </div>
    </div>
  );
}
