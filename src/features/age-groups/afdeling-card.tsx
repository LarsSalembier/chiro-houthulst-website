import { Photo } from "~/components/site/photo";
import Link from "next/link";
import {
  afdelingName,
  birthYears,
  chirojaar,
  formatBirthYears,
  formatGrades,
  groupSlug,
} from "./chiro";
import { GENDER_LABELS } from "~/features/calendar/format";
import type { AgeGroupRecord } from "~/features/calendar/occurrences";
import { today } from "~/features/calendar/time";
import { cn } from "~/lib/cn";

/** The picture for an afdeling: its own photo, else its badge. */
export function afdelingPicture(group: AgeGroupRecord) {
  if (group.photoUrl) return { src: group.photoUrl, badge: false };
  return group.badgeUrl ? { src: group.badgeUrl, badge: true } : null;
}

export const mascotOf = (group: AgeGroupRecord) => group.mascotName;

/** "1ste en 2de leerjaar · geboren in 2019–2020" as separate facts. */
export function afdelingFacts(group: AgeGroupRecord) {
  const year = chirojaar(today());
  return {
    grades: formatGrades(group.firstGrade, group.lastGrade),
    born: formatBirthYears(birthYears(group.firstGrade, group.lastGrade, year)),
    gender: group.gender ? GENDER_LABELS[group.gender] : null,
    official:
      group.afdeling && afdelingName(group.afdeling) !== group.name
        ? afdelingName(group.afdeling)
        : null,
  };
}

/** One afdeling in the overview: picture, name, who it's for. */
export function AfdelingCard({ group }: { group: AgeGroupRecord }) {
  const picture = afdelingPicture(group);
  const facts = afdelingFacts(group);
  const mascot = mascotOf(group);
  return (
    <Link
      href={`/afdelingen/${groupSlug(group)}`}
      className="group flex items-start gap-5 rounded-2xl py-2 focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <span
        className={cn(
          "relative size-24 shrink-0 sm:size-28",
          (!picture || !picture.badge) && "overflow-hidden rounded-2xl",
          !picture && "bg-ink/[0.05]",
        )}
        style={
          !picture && group.color ? { backgroundColor: group.color } : undefined
        }
      >
        {picture && (
          <Photo
            src={picture.src}
            alt=""
            fill
            sizes="112px"
            className={picture.badge ? "object-contain" : "object-cover"}
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="font-display decoration-bordeaux/40 block text-2xl leading-tight font-bold underline-offset-4 group-hover:underline">
          {group.name}
        </span>
        <span className="text-ink-soft mt-1 block">
          {[facts.grades, facts.born].filter(Boolean).join(", ")}
        </span>
        {(facts.gender || mascot) && (
          <span className="text-ink-soft mt-1 block text-sm">
            {[facts.gender, mascot ? `Mascotte: ${mascot}` : null]
              .filter(Boolean)
              .join(". ")}
          </span>
        )}
      </span>
    </Link>
  );
}
