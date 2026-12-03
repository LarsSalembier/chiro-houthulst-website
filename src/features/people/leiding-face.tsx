import { Photo } from "~/components/site/photo";
import { cn } from "~/lib/cn";

/** A person as a photo (or initial) with their name under it. */
export function LeidingFace({
  name,
  photoUrl,
  size = "md",
}: {
  name: string;
  photoUrl: string | null;
  size?: "md" | "lg";
}) {
  const box = size === "lg" ? "size-28 sm:size-32" : "size-20 sm:size-24";
  return (
    <figure className="flex w-28 flex-col items-center text-center sm:w-32">
      {photoUrl ? (
        <Photo
          src={photoUrl}
          alt=""
          width={256}
          height={256}
          sizes="128px"
          className={cn(box, "rounded-full object-cover")}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            box,
            "bg-ink/[0.06] font-display grid place-items-center rounded-full text-3xl font-bold",
          )}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <figcaption className="mt-3 leading-tight font-medium">{name}</figcaption>
    </figure>
  );
}
