"use client";

import { Breadcrumbs, BreadcrumbsItem } from "@heroui/react";

interface Crumb {
  href?: string;
  label: string;
}

interface BreadcrumbsWrapperProps {
  items: Crumb[];
}

export default function BreadcrumbsWrapper({ items }: BreadcrumbsWrapperProps) {
  return (
    <Breadcrumbs className="mb-6">
      {items.map((item, index) => (
        <BreadcrumbsItem key={`${item.label}-${index}`} href={item.href}>
          {item.label}
        </BreadcrumbsItem>
      ))}
    </Breadcrumbs>
  );
}
