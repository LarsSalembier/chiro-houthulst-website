import { Button } from "@heroui/react";
import EditIcon from "../icons/edit-icon";
import LinkButton from "./link-button";

interface EditButtonProps {
  onPress?: () => void;
  content: string;
  size?: "sm" | "md" | "lg";
  isIconOnly?: boolean;
  href?: string;
}

export default function EditButton({
  onPress,
  content,
  size = "md",
  isIconOnly,
  href,
}: EditButtonProps) {
  const children = (
    <>
      <EditIcon />
      {!isIconOnly ? content : null}
    </>
  );

  if (href) {
    return (
      <LinkButton
        href={href}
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
      onPress={onPress}
      size={size}
      isIconOnly={isIconOnly}
      aria-label={isIconOnly ? content : undefined}
    >
      {children}
    </Button>
  );
}
