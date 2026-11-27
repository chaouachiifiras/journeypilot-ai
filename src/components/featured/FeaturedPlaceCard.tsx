import { useState } from "react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { ExternalLink, MapPin, type LucideIcon } from "lucide-react";
import { googleSearchUrl, openMapSearch } from "@/lib/maps";

export type StoredPhoto = { url: string; credit: string | null };

/**
 * Read-only place card for the trending sample trips: a stored photo (from the
 * featured-photos bucket, never fetched from Google on view), the name, a few
 * facts and a Google Maps link. Same card language as the generated trip page.
 */
export function FeaturedPlaceCard({
  name,
  city,
  photo,
  icon: Icon,
  eyebrow,
  text,
  quote,
  chips,
  index,
}: {
  name: string;
  city: string;
  photo?: StoredPhoto | null;
  icon: LucideIcon;
  eyebrow?: string;
  text?: string;
  quote?: string;
  chips?: Array<string | undefined | null | false>;
  index: number;
}) {
  const { t } = useTranslation();
  const [broken, setBroken] = useState(false);
  const query = `${name} ${city}`;
  const visibleChips = (chips ?? []).filter(Boolean) as string[];
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: Math.min(index, 4) * 0.05 }}
      className="card card-hover flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-brand">
        {photo?.url && !broken ? (
          <img src={photo.url} alt={name} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-primary-foreground/80">
            <Icon className="h-10 w-10" />
          </div>
        )}
        {photo?.credit && !broken && (
          <span className="absolute bottom-2 end-2 max-w-[85%] truncate rounded bg-background/85 px-2 py-0.5 text-[10px] text-foreground">
            {photo.credit}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {eyebrow && <span className="text-[11px] font-bold uppercase tracking-wider text-copper">{eyebrow}</span>}
        <h3 className="title-md mt-1">{name}</h3>
        {quote && <p className="mt-3 font-display text-[1.02rem] italic leading-relaxed text-muted-foreground">“{quote}”</p>}
        {text && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>}
        {visibleChips.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {visibleChips.map((c, i) => (
              <span key={i} className="badge">{c}</span>
            ))}
          </div>
        )}
        <div className="mt-4">
          <a
            href={googleSearchUrl(query)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { e.preventDefault(); openMapSearch(query); }}
            className="btn btn-secondary btn-sm"
          >
            <MapPin /> {t("trip.maps")} <ExternalLink />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
