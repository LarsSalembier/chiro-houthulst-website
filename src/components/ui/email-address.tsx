import { cn } from "~/lib/cn";
import MailIcon from "../icons/mail-icon";

interface EmailAddressProps {
  address: string;
  className?: string;
}

export default function EmailAddress({
  address,
  className,
}: EmailAddressProps) {
  return (
    <a
      href={`mailto:${address}`}
      className={cn(
        "link inline-flex gap-1 text-base md:text-lg",
        className,
      )}
    >
      <MailIcon size={20} />
      {address}
    </a>
  );
}
