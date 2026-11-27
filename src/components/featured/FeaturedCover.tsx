import { useState } from "react";
import { Compass } from "lucide-react";

type Cover = { url: string; credit: string | null; creditUrl: string | null } | null;
export function FeaturedCover({ cover, city }: { cover: Cover; city: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-emerald">
      {cover && !failed ? (
        <img src={cover.url} alt={city} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-primary-foreground"><Compass className="h-12 w-12" /></div>
      )}
      {cover?.credit && !failed && <span className="absolute bottom-2 end-2 max-w-[90%] truncate rounded bg-background/90 px-2 py-1 text-[10px] text-foreground">{cover.credit}</span>}
    </div>
  );
}
