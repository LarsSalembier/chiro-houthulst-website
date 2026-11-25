import { cn } from "~/lib/cn";
import PhoneIcon from "../icons/phone-icon";

interface PhoneNumberProps {
  number: string;
  className?: string;
}

export default function PhoneNumber({ number, className }: PhoneNumberProps) {
  return (
    <a
      href={`tel:${number}`}
      className={cn(
        "link flex items-center gap-1 text-base md:text-lg",
        className,
      )}
    >
      <PhoneIcon size={18} />
      {number}
    </a>
  );
}
