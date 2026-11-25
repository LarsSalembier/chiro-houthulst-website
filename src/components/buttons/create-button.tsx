import { Button } from "@heroui/react";
import PlusIcon from "../icons/plus-icon";
import LinkButton from "./link-button";

interface CreateButtonProps {
  onPress?: () => void;
  content: string;
  size?: "sm" | "md" | "lg";
  isIconOnly?: boolean;
  href?: string;
}

export default function CreateButton({
  onPress,
  content,
  size = "md",
  isIconOnly,
  href,
}: CreateButtonProps) {
  const children = (
    <>
      <PlusIcon />
      {!isIconOnly ? content : null}
    </>
  );

  if (href) {
    return (
      <LinkButton
        href={href}
        variant="primary"
        size={size}
        isIconOnly={isIconOnly}
        aria-label={isIconOnly ? content : undefined}
      >
        {children}
      </LinkButton>
    );
  }

  return (
    <Button
      variant="primary"
      onPress={onPress}
      size={size}
      isIconOnly={isIconOnly}
      aria-label={isIconOnly ? content : undefined}
    >
      {children}
    </Button>
  );
}
