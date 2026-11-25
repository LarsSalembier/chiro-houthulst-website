import { Button } from "@heroui/react";
import TrashIcon from "../icons/trash-icon";
import LinkButton from "./link-button";

interface RemoveButtonProps {
  onPress?: () => void;
  content: string;
  size?: "sm" | "md" | "lg";
  isIconOnly?: boolean;
  href?: string;
}

export default function RemoveButton({
  onPress,
  content,
  size = "md",
  isIconOnly,
  href,
}: RemoveButtonProps) {
  const children = (
    <>
      <TrashIcon />
      {!isIconOnly ? content : null}
    </>
  );

  if (href) {
    return (
      <LinkButton
        href={href}
        variant="danger"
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
      variant="danger"
      onPress={onPress}
      size={size}
      isIconOnly={isIconOnly}
      aria-label={isIconOnly ? content : undefined}
    >
      {children}
    </Button>
  );
}
