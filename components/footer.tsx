import { Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/20 py-6 text-sm md:flex-row">
      <div className="flex items-center gap-2">
        <span>Built by</span>
        <a
          href="https://github.com/oussama-zbair"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-medium text-sky-600 hover:underline dark:text-sky-300"
        >
          Oussama Zbair
          <Github className="h-4 w-4" />
        </a>
      </div>
      <p className="text-muted-foreground">
        © {new Date().getFullYear()} All rights reserved. Data by OpenWeatherMap.
      </p>
    </footer>
  );
}
