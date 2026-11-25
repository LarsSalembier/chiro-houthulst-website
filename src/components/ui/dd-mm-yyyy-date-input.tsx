"use client";

import { useState } from "react";
import {
  Description,
  FieldError,
  Input,
  Label,
  TextField,
} from "@heroui/react";

interface DDMMYYYYDateInputProps {
  label: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  isInvalid?: boolean;
  errorMessage?: string;
  isRequired?: boolean;
  placeholder?: string;
}

function formatDate(value: Date): string {
  const day = value.getDate().toString().padStart(2, "0");
  const month = (value.getMonth() + 1).toString().padStart(2, "0");
  const year = value.getFullYear();
  return `${day}-${month}-${year}`;
}

export default function DDMMYYYYDateInput({
  label,
  value,
  onChange,
  isInvalid = false,
  errorMessage,
  isRequired = false,
  placeholder = "dd-mm-yyyy",
}: DDMMYYYYDateInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const inputValue = draft ?? (value ? formatDate(value) : "");

  const handleBlur = () => {
    if (inputValue.trim() === "") {
      setDraft(null);
      onChange(undefined);
      return;
    }

    const dateRegex = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
    const match = dateRegex.exec(inputValue);

    if (match) {
      const [, dayStr, monthStr, yearStr] = match;
      if (dayStr && monthStr && yearStr) {
        const day = parseInt(dayStr, 10);
        const month = parseInt(monthStr, 10) - 1;
        const year = parseInt(yearStr, 10);

        if (
          day >= 1 &&
          day <= 31 &&
          month >= 0 &&
          month <= 11 &&
          year >= 1900 &&
          year <= 2100
        ) {
          const date = new Date(year, month, day);
          if (
            date.getDate() === day &&
            date.getMonth() === month &&
            date.getFullYear() === year
          ) {
            setDraft(null);
            onChange(date);
            return;
          }
        }
      }
    }
  };

  return (
    <TextField
      isInvalid={isInvalid}
      isRequired={isRequired}
      value={inputValue}
      onChange={setDraft}
      onBlur={handleBlur}
    >
      <Label>{label}</Label>
      <Input placeholder={placeholder} />
      <Description>Format: dd-mm-yyyy (bijvoorbeeld: 15-03-2024)</Description>
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </TextField>
  );
}
