"use client";

import {
  Calendar,
  DateField,
  DatePicker,
  Description,
  FieldError,
  Label,
  Switch,
  TimeField,
} from "@heroui/react";
import {
  parseDate,
  parseTime,
  type CalendarDate,
} from "@internationalized/date";
import { cn } from "~/lib/cn";

/**
 * Form building blocks for beheer. Days and times stay strings in state
 * ("2026-12-12", "14:30"), so they round-trip to the server untouched.
 */

/** A titled group of fields, one column, readable width. */
export function FormSection({
  title,
  description,
  children,
  id,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-titel` : undefined}
      className={cn(
        "border-ink/10 max-w-3xl scroll-mt-24 space-y-5 border-t py-8",
        className,
      )}
    >
      <div>
        <h2
          id={id ? `${id}-titel` : undefined}
          className="font-display text-xl leading-tight font-bold"
        >
          {title}
        </h2>
        {description && (
          <p className="text-ink-soft mt-1 text-sm">{description}</p>
        )}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

function toCalendarDate(value: string | null): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

export function DayField({
  label,
  value,
  onChange,
  isRequired,
  description,
  error,
  minValue,
  className,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  isRequired?: boolean;
  description?: string;
  error?: string;
  minValue?: string | null;
  className?: string;
}) {
  return (
    <DatePicker
      className={cn("w-full", className)}
      value={toCalendarDate(value)}
      onChange={(next) => onChange(next ? next.toString() : null)}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      minValue={toCalendarDate(minValue ?? null) ?? undefined}
    >
      <Label>{label}</Label>
      <DateField.Group fullWidth>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      {description && <Description>{description}</Description>}
      {error && <FieldError>{error}</FieldError>}
      <DatePicker.Popover>
        <Calendar aria-label={label}>
          <Calendar.Header>
            <Calendar.YearPickerTrigger>
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton slot="previous" />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => <Calendar.Cell date={date} />}
            </Calendar.GridBody>
          </Calendar.Grid>
          <Calendar.YearPickerGrid>
            <Calendar.YearPickerGridBody>
              {({ year }) => <Calendar.YearPickerCell year={year} />}
            </Calendar.YearPickerGridBody>
          </Calendar.YearPickerGrid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

export function TimeInput({
  label,
  value,
  onChange,
  isRequired,
  description,
  error,
  className,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  isRequired?: boolean;
  description?: string;
  error?: string;
  className?: string;
}) {
  let parsed = null;
  try {
    parsed = value ? parseTime(value) : null;
  } catch {
    parsed = null;
  }
  return (
    <TimeField
      className={cn("w-full", className)}
      value={parsed}
      onChange={(next) =>
        onChange(
          next
            ? `${String(next.hour).padStart(2, "0")}:${String(next.minute).padStart(2, "0")}`
            : null,
        )
      }
      hourCycle={24}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
    >
      <Label>{label}</Label>
      <TimeField.Group fullWidth>
        <TimeField.Input>
          {(segment) => <TimeField.Segment segment={segment} />}
        </TimeField.Input>
      </TimeField.Group>
      {description && <Description>{description}</Description>}
      {error && <FieldError>{error}</FieldError>}
    </TimeField>
  );
}

/** A switch with its label and an optional line explaining what "on" does. */
export function SwitchField({
  label,
  description,
  isSelected,
  onChange,
}: {
  label: string;
  description?: React.ReactNode;
  isSelected: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Switch
      isSelected={isSelected}
      onChange={onChange}
      className="flex flex-row items-start gap-3"
    >
      {/* The control sits inside the label, so the toggle itself is clickable. */}
      <Switch.Content className="flex flex-row items-start gap-3">
        <Switch.Control className="mt-0.5 shrink-0">
          <Switch.Thumb />
        </Switch.Control>
        <span className="flex flex-col items-start gap-0.5">
          <Label className="text-base">{label}</Label>
          {description && <Description>{description}</Description>}
        </span>
      </Switch.Content>
    </Switch>
  );
}
