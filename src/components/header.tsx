import { ArtisanLogo } from "./icons";

export function Header() {
  return (
    <header className="flex h-16 items-center border-b px-4 md:px-6">
      <div className="flex items-center gap-2">
        <ArtisanLogo className="h-7 w-7 text-primary" />
        <h1 className="bg-gradient-to-r from-amber-300 via-amber-500 to-yellow-500 bg-clip-text text-xl font-bold text-transparent md:text-2xl">
          Artisan AI
        </h1>
      </div>
    </header>
  );
}
