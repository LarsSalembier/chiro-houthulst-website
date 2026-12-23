"use client";

import { useMemo, useRef, useState } from "react";
import { uploadErrorToast } from "~/lib/upload-error";
import type { Version } from "~/lib/version";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Checkbox,
  Description,
  Input,
  Label,
  ListBox,
  Modal,
  NumberField,
  Radio,
  RadioGroup,
  Select,
  TextArea,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  toast,
  useOverlayState,
} from "@heroui/react";
import { Paperclip, Plus, X } from "lucide-react";
import { useUploadThing } from "~/lib/uploadthing";
import {
  DayField,
  FormSection,
  SwitchField,
  TimeInput,
} from "~/components/admin/fields";
import { ImageUpload } from "~/components/admin/image-upload";
import { LocationSelect } from "~/components/admin/location-select";
import { groupTree } from "~/features/age-groups/chiro";
import { AgeGroupDot } from "~/features/calendar/age-group-dot";
import {
  formatClock,
  formatCancelled,
  formatExcluded,
  formatLongDate,
  formatRecurrence,
  formatTimeRange,
  guessLinkLabel,
  WEEKDAYS,
  formatSeriesStatus,
} from "~/features/calendar/format";
import {
  inputInstants,
  type EventExceptionInput,
  type EventInput,
} from "~/features/calendar/input";
import {
  coversAudience,
  displayLastDay,
  weekendEnd,
  expandEvents,
  type AgeGroupRecord,
  type EventRecord,
  type Occurrence,
  type PlaceRecord,
  isSundayOff,
} from "~/features/calendar/occurrences";
import {
  addDays,
  addMonths,
  daysBetween,
  today,
  weekday,
} from "~/features/calendar/time";
import type { Recurrence } from "~/features/calendar/types";
import { coverFor, type GalleryItem } from "~/features/gallery/cover";
import { errorToast } from "~/lib/error-toast";
import { cn } from "~/lib/cn";
import { deleteEvent, saveEvent } from "./actions";

const DRAFT_ID = -1;
/** Monday first, the way Belgian calendars show the week. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

type Props = {
  /** The version opened, so a save can't overwrite someone else's. */
  version?: Version;
  id: number | null;
  initial: EventInput;
  allEvents: EventRecord[];
  ageGroups: AgeGroupRecord[];
  locations: PlaceRecord[];
  gallery: GalleryItem[];
  /** Leiding without the calendar right: only their own afdelingen. */
  allowedGroupIds?: number[] | null;
};

export function EventEditor({
  id,
  initial,
  version,
  allEvents,
  ageGroups,
  locations: initialLocations,
  gallery,
  allowedGroupIds = null,
}: Props) {
  const fallbackCover =
    coverFor({ id: id ?? 0, coverImageUrl: null, showCover: true }, gallery) ??
    undefined;
  const locations = initialLocations;
  const router = useRouter();
  const [draft, setDraft] = useState<EventInput>(() => withEndDay(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showAllDates, setShowAllDates] = useState(false);
  const [exceptionOpens, setExceptionOpens] = useState(0);
  const [exceptionDate, setExceptionDate] = useState<string | null>(null);
  const exceptionModal = useOverlayState();

  const update = (patch: Partial<EventInput>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(patch)) delete next[key];
      delete next.form;
      return next;
    });
  };

  const others = useMemo(
    () => allEvents.filter((e) => e.id !== id),
    [allEvents, id],
  );
  const record = useMemo(
    () => toRecord(draft, id ?? DRAFT_ID, locations, ageGroups),
    [draft, id, locations, ageGroups],
  );
  const preview = useMemo(
    () =>
      record
        ? (expandEvents([record], {
            from: record.recurrence
              ? maxDay(today(), draft.startDay)
              : draft.startDay,
            to: addMonths(draft.startDay, 24),
          })[0] ?? null)
        : null,
    [record, draft.startDay],
  );

  // Series dates for the exceptions list, with replacements by other events.
  const seriesDates = useMemo(() => {
    if (!record?.recurrence) return [];
    const from = maxDay(today(), draft.startDay);
    const to = record.recurrence.until ?? addMonths(from, 12);
    return expandEvents([record, ...others], { from, to })
      .filter((o) => o.event.id === record.id)
      .slice(0, 120);
  }, [record, others, draft.startDay]);

  // Yielding series (the Chirozondag) this one-off pushes aside.
  const lastDay = record
    ? displayLastDay(record.startDate, record.endDate, record.allDay)
    : draft.startDay;
  // Yielding series on the event's days, and on the rest of that weekend.
  const nearbySeries = useMemo(() => {
    if (!record || record.recurrence) return [];
    return expandEvents(others, {
      from: draft.startDay,
      to: weekendEnd(lastDay),
    }).filter((o) => o.isRecurring && o.event.yieldsToEvents && !o.cancelled);
  }, [record, others, draft.startDay, lastDay]);
  const sameDaySeries = nearbySeries.filter((o) => o.date <= lastDay);
  const replaced = sameDaySeries.filter(
    (o) => record && coversAudience(record, o.event),
  );
  const notReplaced = sameDaySeries.filter(
    (o) => record && !coversAudience(record, o.event),
  );
  const weekendSeries = nearbySeries.filter(
    (o) => o.date > lastDay && record && coversAudience(record, o.event),
  );

  const save = async () => {
    setSaving(true);
    try {
      const result = await saveEvent(
        id,
        {
          ...draft,
          endDay: draft.recurrence ? null : endDay,
          links: draft.links.filter((l) => l.url.trim()),
          prices: draft.prices,
        },
        id === null ? undefined : version,
      );
      if (!result.ok) {
        setErrors(result.errors);
        toast.danger("Nog niet opgeslagen", {
          description:
            result.errors.form ?? "Kijk de velden in het rood even na.",
        });
        return;
      }
      toast.success(id ? "Activiteit opgeslagen" : "Activiteit toegevoegd");
      router.push(`/beheer/kalender?maand=${draft.startDay.slice(0, 7)}`);
      router.refresh();
    } catch (error) {
      errorToast("Opslaan van de activiteit mislukt", () => void save(), error);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (id === null) return;
    const what = draft.recurrence
      ? "deze reeks, met alle data en uitzonderingen,"
      : "deze activiteit";
    if (!confirm(`Ben je zeker dat je ${what} wilt verwijderen?`)) return;
    try {
      await deleteEvent(id);
      toast.success("Activiteit verwijderd");
      router.push("/beheer/kalender");
      router.refresh();
    } catch (error) {
      errorToast("Verwijderen mislukt", () => void remove(), error);
    }
  };

  const exception =
    exceptionDate !== null
      ? (draft.exceptions.find((e) => e.date === exceptionDate) ??
        emptyException(exceptionDate))
      : null;
  const setException = (next: EventExceptionInput | null, date: string) => {
    update({
      exceptions: [
        ...draft.exceptions.filter((e) => e.date !== date),
        ...(next ? [next] : []),
      ],
    });
  };
  const openException = (date: string) => {
    setExceptionDate(date);
    setExceptionOpens((n) => n + 1);
    exceptionModal.open();
  };

  const rule = draft.recurrence;
  const setRule = (patch: Partial<Recurrence> | null) =>
    update({
      recurrence:
        patch === null
          ? null
          : {
              freq: "weekly",
              interval: 1,
              weekdays: [weekday(draft.startDay)],
              until: null,
              ...rule,
              ...patch,
            },
    });

  // The editor always has an end day; the start day when it ends that day.
  const endDay = draft.endDay ?? draft.startDay;
  const whenHint = (() => {
    if (!preview) return null;
    if (rule) {
      return draft.endTime &&
        draft.startTime &&
        draft.endTime <= draft.startTime
        ? `Eindigt telkens de volgende dag om ${formatClock(draft.endTime)}.`
        : null;
    }
    if (
      !draft.allDay &&
      endDay > draft.startDay &&
      preview.firstDay === preview.lastDay
    ) {
      return `Eindigt ${formatLongDate(endDay)
        .toLowerCase()
        .replace(
          / \d{4}$/,
          "",
        )} om ${formatClock(draft.endTime!)}. Op de website staat het enkel op ${formatLongDate(
        draft.startDay,
      )
        .toLowerCase()
        .replace(/ \d{4}$/, "")}.`;
    }
    return null;
  })();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="pb-28"
    >
      <div className="max-w-3xl">
        <div className="min-w-0">
          <TextField
            isRequired
            value={draft.title}
            onChange={(title) => update({ title })}
            isInvalid={Boolean(errors.title)}
            className="pb-8"
          >
            <Label>Titel</Label>
            <Input
              placeholder="Bijvoorbeeld: Spaghettifestijn"
              className="font-display h-14 text-2xl font-bold"
            />
            {errors.title && <ErrorText>{errors.title}</ErrorText>}
          </TextField>

          <FormSection id="wanneer" title="Wanneer">
            <SwitchField
              label="Hele dag"
              isSelected={draft.allDay}
              onChange={(allDay) =>
                update({
                  allDay,
                  startTime: allDay ? null : (draft.startTime ?? "14:00"),
                  endTime: allDay ? null : (draft.endTime ?? "17:00"),
                  endDay: allDay ? draft.startDay : endDay,
                })
              }
            />

            <div className="grid grid-cols-[1fr_7.5rem] gap-3 sm:gap-4">
              <DayField
                label={rule ? "Eerste keer" : draft.allDay ? "Van" : "Begin"}
                value={draft.startDay}
                onChange={(startDay) => {
                  if (!startDay) return;
                  // Keep the length: moving the start moves the end along.
                  const length = daysBetween(draft.startDay, endDay);
                  update({
                    startDay,
                    endDay: addDays(startDay, Math.max(0, length)),
                    recurrence:
                      rule?.freq === "weekly" && rule.weekdays?.length === 1
                        ? { ...rule, weekdays: [weekday(startDay)] }
                        : rule,
                  });
                }}
                isRequired
                error={errors.startDay}
                className={
                  draft.allDay ? "col-span-2 sm:col-span-1" : undefined
                }
              />
              {!draft.allDay && (
                <TimeInput
                  label="Uur"
                  value={draft.startTime}
                  onChange={(startTime) => update({ startTime })}
                  isRequired
                  error={errors.startTime}
                />
              )}
              {!rule && (
                <DayField
                  label={draft.allDay ? "Tot en met" : "Einde"}
                  value={endDay}
                  onChange={(next) => next && update({ endDay: next })}
                  minValue={draft.startDay}
                  error={errors.endDay}
                  className={
                    draft.allDay ? "col-span-2 sm:col-span-1" : undefined
                  }
                />
              )}
              {!draft.allDay && (
                <TimeInput
                  label={rule ? "Tot" : "Uur"}
                  value={draft.endTime}
                  onChange={(endTime) => {
                    // A fuif until 3u: an end before the start is the next morning.
                    const nextMorning =
                      !rule &&
                      endTime !== null &&
                      draft.startTime !== null &&
                      endTime <= draft.startTime &&
                      endDay === draft.startDay;
                    update({
                      endTime,
                      ...(nextMorning
                        ? { endDay: addDays(draft.startDay, 1) }
                        : {}),
                    });
                  }}
                  className={rule ? "col-start-2" : undefined}
                />
              )}
            </div>
            {whenHint && (
              <p className="text-ink-soft -mt-1 text-sm">{whenHint}</p>
            )}
            {!draft.allDay && ageGroups.length > 0 && (
              <GroupTimesEditor
                value={draft.groupTimes}
                onChange={(groupTimes) => update({ groupTimes })}
                groups={selectableGroups(ageGroups, [])}
              />
            )}

            <div className="border-ink/10 space-y-4 border-t pt-5">
              <Select
                value={rule?.freq ?? "none"}
                onChange={(key) => {
                  if (key === "none") return setRule(null);
                  setRule({
                    freq: key as Recurrence["freq"],
                    weekdays: [weekday(draft.startDay)],
                  });
                  update({ endDay: null });
                }}
                className="max-w-sm"
              >
                <Label>Herhalen</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {[
                      ["none", "Niet herhalen"],
                      ["weekly", "Elke week"],
                      [
                        "monthly",
                        `Elke maand (${nthWeekdayLabel(draft.startDay)})`,
                      ],
                      ["daily", "Elke dag"],
                    ].map(([key, label]) => (
                      <ListBox.Item key={key} id={key} textValue={label}>
                        {label}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>

              {rule && (
                <>
                  {rule.freq === "weekly" && (
                    <div>
                      <p className="mb-2 text-sm font-medium">Op</p>
                      <ToggleButtonGroup
                        aria-label="Dagen van de week"
                        selectionMode="multiple"
                        selectedKeys={
                          new Set((rule.weekdays ?? []).map(String))
                        }
                        onSelectionChange={(keys) => {
                          const weekdays = [...keys].map(Number);
                          if (weekdays.length > 0) setRule({ weekdays });
                        }}
                      >
                        {WEEK.map((d, i) => (
                          <ToggleButton
                            key={d}
                            id={String(d)}
                            aria-label={WEEKDAYS[d]}
                          >
                            {i > 0 && <ToggleButtonGroup.Separator />}
                            {WEEKDAYS[d]!.slice(0, 2)}
                          </ToggleButton>
                        ))}
                      </ToggleButtonGroup>
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField
                      value={rule.interval}
                      onChange={(interval) =>
                        setRule({
                          interval: Number.isFinite(interval)
                            ? Math.max(1, interval)
                            : 1,
                        })
                      }
                      minValue={1}
                      maxValue={52}
                    >
                      <Label>
                        Om de hoeveel{" "}
                        {rule.freq === "daily"
                          ? "dagen"
                          : rule.freq === "weekly"
                            ? "weken"
                            : "maanden"}
                      </Label>
                      <NumberField.Group>
                        <NumberField.DecrementButton />
                        <NumberField.Input />
                        <NumberField.IncrementButton />
                      </NumberField.Group>
                    </NumberField>
                    <DayField
                      label="Laatste keer"
                      value={rule.until}
                      onChange={(until) => setRule({ until })}
                      minValue={draft.startDay}
                      description="Leeg: blijft doorlopen."
                      error={errors.recurrence}
                    />
                  </div>
                  <p className="text-ink-soft text-sm">
                    {formatRecurrence(normalizeRule(rule), draft.startDay)}
                    {preview &&
                      !draft.allDay &&
                      `, ${formatTimeRange(preview)}`}
                    .
                  </p>
                  <SwitchField
                    label="Wijkt voor andere activiteiten"
                    description="Valt er een andere activiteit op die dag, dan vervalt deze datum vanzelf."
                    isSelected={draft.yieldsToEvents}
                    onChange={(yieldsToEvents) => update({ yieldsToEvents })}
                  />
                </>
              )}

              {!rule && notReplaced.length > 0 && (
                <p className="text-ink-soft text-sm">
                  Op {formatLongDate(notReplaced[0]!.date).toLowerCase()} is er
                  ook {uniqueTitles(notReplaced)}. Die gaat gewoon door, want
                  deze activiteit is niet voor alle afdelingen.
                </p>
              )}
              {!rule && replaced.length > 0 && (
                <SwitchField
                  label={`Vervangt ${uniqueTitles(replaced)} die dag`}
                  description={`Op ${replaced
                    .map((o) => formatLongDate(o.date).toLowerCase())
                    .join(
                      " en ",
                    )} is er normaal ${uniqueTitles(replaced)}. Zet dit uit als die toch doorgaat.`}
                  isSelected={draft.replacesRecurring}
                  onChange={(replacesRecurring) =>
                    update({ replacesRecurring })
                  }
                />
              )}
              {!rule && replaced.length > 0 && draft.replacesRecurring && (
                <SwitchField
                  label={`Is een speciale ${uniqueTitles(replaced)}`}
                  description={`Zoals Carnaval of Vriendjesdag: op de website is het die dag gewoon ${uniqueTitles(replaced)}, niet doorstreept. Zet dit uit voor iets dat in de plaats komt, zoals Al Denté.`}
                  isSelected={draft.isSpecialSunday}
                  onChange={(isSpecialSunday) => update({ isSpecialSunday })}
                />
              )}
              {!rule && weekendSeries.length > 0 && (
                <SwitchField
                  label={`Ook geen ${uniqueTitles(weekendSeries)} op ${weekendSeries
                    .map((o) =>
                      formatLongDate(o.date)
                        .replace(/ \d{4}$/, "")
                        .toLowerCase(),
                    )
                    .join(" en ")}`}
                  description="De zondag van datzelfde weekend vervalt, en de website zegt waarom."
                  isSelected={draft.replacesWeekend}
                  onChange={(replacesWeekend) => update({ replacesWeekend })}
                />
              )}
            </div>
          </FormSection>

          {rule && (
            <FormSection
              id="data"
              title="Data en uitzonderingen"
              description="Schrap een datum of pas er één aan. De reden komt op de website."
            >
              {seriesDates.length === 0 ? (
                <p className="text-ink-soft">
                  Er vallen geen komende data in deze reeks.
                </p>
              ) : (
                <>
                  <ul className="divide-ink/10 border-ink/10 divide-y border-y">
                    {(showAllDates ? seriesDates : seriesDates.slice(0, 8)).map(
                      (o) => (
                        <SeriesDateRow
                          key={o.key}
                          occurrence={o}
                          baseTitle={draft.title}
                          groups={ageGroups}
                          onEdit={() => openException(o.date)}
                          onToggle={() => {
                            const current = draft.exceptions.find(
                              (e) => e.date === o.date,
                            );
                            if (current?.cancelled) {
                              setException(
                                { ...current, cancelled: false },
                                o.date,
                              );
                            } else {
                              openException(o.date);
                              setException(
                                {
                                  ...(current ?? emptyException(o.date)),
                                  cancelled: true,
                                },
                                o.date,
                              );
                            }
                          }}
                        />
                      ),
                    )}
                  </ul>
                  {seriesDates.length > 8 && (
                    <button
                      type="button"
                      className="text-bordeaux -my-2 py-2 text-sm font-medium hover:underline"
                      onClick={() => setShowAllDates(!showAllDates)}
                    >
                      {showAllDates
                        ? "Toon minder data"
                        : `Toon alle ${seriesDates.length} data`}
                    </button>
                  )}
                </>
              )}
            </FormSection>
          )}

          <FormSection id="waar" title="Waar">
            <PlacePicker draft={draft} update={update} />
          </FormSection>

          <FormSection
            id="voor-wie"
            title="Voor wie"
            description="Niets gekozen: voor iedereen."
          >
            {ageGroups.length === 0 ? (
              <p className="text-ink-soft">
                Er zijn nog geen afdelingen.{" "}
                <Link
                  href="/beheer/afdelingen"
                  className="text-bordeaux underline"
                >
                  Afdelingen toevoegen
                </Link>
              </p>
            ) : (
              <GroupChips
                groups={selectableGroups(
                  allowedGroupIds
                    ? ageGroups.filter((g) => allowedGroupIds.includes(g.id))
                    : ageGroups,
                  draft.ageGroupIds,
                )}
                value={draft.ageGroupIds}
                onChange={(ageGroupIds) => update({ ageGroupIds })}
              />
            )}
          </FormSection>

          <FormSection id="uitleg" title="Uitleg en foto">
            <TextField
              value={draft.description ?? ""}
              onChange={(description) => update({ description })}
            >
              <Label>Beschrijving</Label>
              <TextArea
                rows={7}
                placeholder="Wat gaan we doen, wat breng je mee, wanneer kom je terug…"
              />
              <Description>
                Een lege regel begint een nieuwe alinea.
              </Description>
            </TextField>
            <SwitchField
              label="Met foto"
              description={
                draft.showCover
                  ? "Zonder eigen foto kiest de website er een uit de galerij."
                  : "De activiteit staat er zonder foto."
              }
              isSelected={draft.showCover}
              onChange={(showCover) => update({ showCover })}
            />
            {draft.showCover && (
              <ImageUpload
                value={draft.coverImageUrl}
                onChange={(coverImageUrl) => update({ coverImageUrl })}
                fallback={fallbackCover}
              />
            )}
          </FormSection>

          <FormSection
            id="prijs"
            title="Prijs"
            description="Leeg: “Prijs volgt”."
          >
            <PriceEditor
              prices={draft.prices}
              onChange={(prices) => update({ prices })}
            />
          </FormSection>

          <FormSection id="inschrijven" title="Inschrijven">
            <RadioGroup
              value={draft.registration}
              onChange={(value) =>
                update({ registration: value as EventInput["registration"] })
              }
            >
              <Label>Moet je inschrijven?</Label>
              {(
                [
                  ["none", "Niet nodig", "Iedereen kan gewoon komen."],
                  [
                    "optional",
                    "Graag",
                    "Handig voor ons, maar wie niet ingeschreven is, is ook welkom.",
                  ],
                  [
                    "required",
                    "Verplicht",
                    "Zonder inschrijving kan je niet meedoen.",
                  ],
                ] as const
              ).map(([value, label, help]) => (
                <Radio key={value} value={value}>
                  <Radio.Content>
                    <Radio.Control>
                      <Radio.Indicator />
                    </Radio.Control>
                    {label}
                  </Radio.Content>
                  <Description>{help}</Description>
                </Radio>
              ))}
            </RadioGroup>

            {draft.registration !== "none" && (
              <>
                <TextField
                  value={draft.registrationInfo ?? ""}
                  onChange={(registrationInfo) => update({ registrationInfo })}
                >
                  <Label>Hoe en wie?</Label>
                  <TextArea
                    rows={3}
                    placeholder="Ploegen schrijven in via Tournify. Supporters zijn gratis welkom zonder inschrijving."
                  />
                </TextField>
                <TextField
                  value={draft.registrationUrl ?? ""}
                  onChange={(registrationUrl) =>
                    update({ registrationUrl: registrationUrl || null })
                  }
                  isInvalid={Boolean(errors.registrationUrl)}
                >
                  <Label>Link om in te schrijven</Label>
                  <Input placeholder="https://…" type="url" />
                  <Description>
                    Een formulier, Tournify of ticketverkoop. Wordt de grote
                    knop op de pagina.
                  </Description>
                  {errors.registrationUrl && (
                    <ErrorText>{errors.registrationUrl}</ErrorText>
                  )}
                </TextField>
                <div className="grid gap-4 sm:grid-cols-2">
                  <DayField
                    label="Ten laatste op"
                    value={draft.signUpDeadline}
                    onChange={(signUpDeadline) => update({ signUpDeadline })}
                  />
                  <NumberField
                    value={draft.capacity ?? NaN}
                    onChange={(capacity) =>
                      update({
                        capacity:
                          Number.isFinite(capacity) && capacity > 0
                            ? capacity
                            : null,
                      })
                    }
                    minValue={1}
                  >
                    <Label>Maximum aantal plaatsen</Label>
                    <NumberField.Group>
                      <NumberField.Input placeholder="Geen maximum" />
                    </NumberField.Group>
                    <Description>Deelnemers of ploegen.</Description>
                  </NumberField>
                </div>
                <SwitchField
                  label="Volzet"
                  description="De inschrijfknop verdwijnt en de website toont “Volzet”."
                  isSelected={draft.isFull}
                  onChange={(isFull) => update({ isFull })}
                />
              </>
            )}
          </FormSection>

          <FormSection
            id="links"
            title="Links"
            description="Facebook, Tournify, een brief of paklijst."
          >
            <LinkEditor
              links={draft.links}
              onChange={(links) => update({ links })}
              errors={errors}
            />
          </FormSection>

          <FormSection id="status" title="Zichtbaarheid">
            {!rule && (
              <SwitchField
                label="Dit is het kamp"
                description="De homepage telt af tot het vertrek, en toont deze kampdata."
                isSelected={draft.isCamp}
                onChange={(isCamp) => update({ isCamp })}
              />
            )}
            <SwitchField
              label="Op de website"
              description="Uit: een concept dat enkel de leiding in het websitebeheer ziet."
              isSelected={draft.isPublished}
              onChange={(isPublished) => update({ isPublished })}
            />
            <SwitchField
              label="Geannuleerd"
              description={
                rule
                  ? "De hele reeks gaat niet door. Eén datum schrappen doe je bij Data en uitzonderingen."
                  : "Blijft in de kalender staan met “Geannuleerd”, zodat niemand voor een gesloten deur staat."
              }
              isSelected={draft.status === "cancelled"}
              onChange={(cancelled) =>
                update({ status: cancelled ? "cancelled" : "confirmed" })
              }
            />
          </FormSection>
        </div>
      </div>

      <div className="border-ink/10 bg-paper/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur lg:left-[14.5rem]">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-3 sm:px-8">
          {id !== null && (
            <>
              <Button variant="danger-soft" onPress={() => void remove()}>
                Verwijderen
              </Button>
              <Link
                href={`/beheer/kalender/nieuw?kopie=${id}`}
                className="text-ink-soft hover:text-ink hidden min-h-11 items-center px-3 text-sm font-medium sm:inline-flex"
              >
                Dupliceren
              </Link>
            </>
          )}
          {errors.form && (
            <p className="text-danger hidden text-sm md:block">{errors.form}</p>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onPress={() => router.back()}>
              Annuleren
            </Button>
            <Button variant="primary" type="submit" isPending={saving}>
              {id ? "Activiteit opslaan" : "Activiteit toevoegen"}
            </Button>
          </div>
        </div>
      </div>

      {exception && exceptionDate && (
        <ExceptionModal
          key={`${exceptionDate}-${exceptionOpens}`}
          state={exceptionModal}
          date={exceptionDate}
          allDay={draft.allDay}
          value={exception}
          ageGroups={selectableGroups(ageGroups, exception.excludedAgeGroupIds)}
          onSave={(next) => setException(next, exceptionDate)}
          onReset={() => setException(null, exceptionDate)}
        />
      )}
    </form>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p className="text-danger mt-1 text-sm">{children}</p>;
}

function SeriesDateRow({
  occurrence: o,
  baseTitle,
  onEdit,
  onToggle,
  groups,
}: {
  groups: AgeGroupRecord[];
  occurrence: Occurrence;
  baseTitle: string;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const changed =
    o.exception &&
    !o.exception.cancelled &&
    (o.exception.excludedAgeGroupIds.length > 0 ||
      o.exception.title ||
      o.exception.startTime ||
      o.exception.endTime ||
      o.exception.locationId ||
      o.exception.location ||
      o.exception.note);
  let status: React.ReactNode;
  const without = o.excluded.ids.length > 0;
  if (o.replacedBy) status = formatSeriesStatus(o);
  else if (!o.cancelled && without) status = formatExcluded(o, groups);
  else if (o.cancelled) status = formatCancelled(o);
  else if (changed)
    status = [
      o.title !== baseTitle ? o.title : null,
      formatTimeRange(o),
      o.place?.name,
      o.note,
    ]
      .filter(Boolean)
      .join(", ");
  else status = null;

  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 py-2 sm:grid-cols-[11rem_1fr_auto]">
      <span className={cn(isSundayOff(o) && "text-ink-soft line-through")}>
        {formatLongDate(o.date).replace(/ \d{4}$/, "")}
      </span>
      <span
        className={cn(
          "col-span-2 row-start-2 text-sm sm:col-span-1 sm:row-start-auto",
          o.cancelled ? "text-bordeaux" : "text-ink-soft",
        )}
      >
        {status}
      </span>
      {!o.replacedBy && (
        <span className="col-start-2 row-start-1 flex justify-end gap-1 sm:col-start-auto">
          <Button size="sm" variant="ghost" onPress={onToggle}>
            {o.cancelled ? "Terugzetten" : "Schrappen"}
          </Button>
          {!o.cancelled && (
            <Button size="sm" variant="ghost" onPress={onEdit}>
              Aanpassen
            </Button>
          )}
        </span>
      )}
    </li>
  );
}

function ExceptionModal({
  state,
  date,
  allDay,
  value,
  ageGroups,
  onSave,
  onReset,
}: {
  state: ReturnType<typeof useOverlayState>;
  date: string;
  allDay: boolean;
  value: EventExceptionInput;
  ageGroups: AgeGroupRecord[];
  onSave: (value: EventExceptionInput) => void;
  onReset: () => void;
}) {
  const [local, setLocal] = useState(value);
  const set = (patch: Partial<EventExceptionInput>) =>
    setLocal((l) => ({ ...l, ...patch }));

  return (
    <Modal state={state}>
      <Modal.Backdrop variant="blur">
        <Modal.Container size="md">
          <Modal.Dialog>
            {({ close }) => (
              <>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>{formatLongDate(date)}</Modal.Heading>
                </Modal.Header>
                <Modal.Body className="space-y-5">
                  <ExceptionFields
                    value={local}
                    onChange={set}
                    allDay={allDay}
                    ageGroups={ageGroups}
                  />
                </Modal.Body>
                <Modal.Footer>
                  <Button
                    variant="ghost"
                    className="mr-auto"
                    onPress={() => {
                      onReset();
                      close();
                    }}
                  >
                    Zoals de reeks
                  </Button>
                  <Button variant="ghost" onPress={close}>
                    Annuleren
                  </Button>
                  <Button
                    variant="primary"
                    onPress={() => {
                      onSave(local);
                      close();
                    }}
                  >
                    Datum opslaan
                  </Button>
                </Modal.Footer>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

/** The fields for one date of a series: no Chiro at all, or for some afdelingen, or other details. */
export function ExceptionFields({
  value,
  onChange,
  allDay,
  ageGroups,
}: {
  value: EventExceptionInput;
  onChange: (patch: Partial<EventExceptionInput>) => void;
  allDay: boolean;
  ageGroups: AgeGroupRecord[];
}) {
  return (
    <>
      <SwitchField
        label="Geen Chiro deze dag"
        isSelected={value.cancelled}
        onChange={(cancelled) => onChange({ cancelled })}
      />
      {!value.cancelled && ageGroups.length > 0 && (
        <div>
          <p className="mb-1 text-sm font-medium">Geen Chiro voor</p>
          <p className="text-ink-soft mb-2 text-sm">
            Bijvoorbeeld de jongsten die op weekend zijn. De andere afdelingen
            hebben gewoon Chiro.
          </p>
          <GroupChips
            size="sm"
            groups={ageGroups}
            value={value.excludedAgeGroupIds}
            onChange={(excludedAgeGroupIds) =>
              onChange({ excludedAgeGroupIds })
            }
          />
        </div>
      )}
      <TextField
        value={value.note ?? ""}
        onChange={(note) => onChange({ note })}
      >
        <Label>{value.cancelled ? "Reden" : "Opmerking"}</Label>
        <Input
          placeholder={
            value.cancelled ? "Kerstvakantie" : "We spelen in de sporthal"
          }
        />
        <Description>Komt zo op de website.</Description>
      </TextField>
      {!value.cancelled && (
        <>
          <TextField
            value={value.title ?? ""}
            onChange={(title) => onChange({ title })}
          >
            <Label>Andere titel</Label>
            <Input placeholder="Bijvoorbeeld: Pyjamazondag" />
          </TextField>
          {!allDay && (
            <div className="grid grid-cols-2 gap-4">
              <TimeInput
                label="Ander beginuur"
                value={value.startTime}
                onChange={(startTime) => onChange({ startTime })}
              />
              <TimeInput
                label="Ander einduur"
                value={value.endTime}
                onChange={(endTime) => onChange({ endTime })}
              />
            </div>
          )}
          <LocationSelect
            label="Andere plaats"
            placeholder="Zelfde plaats als altijd"
            clearable
            value={value.locationId}
            onChange={(locationId) => onChange({ locationId })}
          />
        </>
      )}
    </>
  );
}

/**
 * One price by default ("€ 14"). A description is optional, also for a single
 * price; with several prices each needs one ("Toegang", "Per ploeg").
 */
function PriceEditor({
  prices,
  onChange,
}: {
  prices: EventInput["prices"];
  onChange: (prices: EventInput["prices"]) => void;
}) {
  const set = (index: number, patch: Partial<EventInput["prices"][number]>) =>
    onChange(prices.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  const removeAt = (index: number) => {
    const rest = prices.filter((_, i) => i !== index);
    // Back to one price: drop an empty description so the field hides again.
    onChange(
      rest.length === 1 && !rest[0]!.label?.trim()
        ? [{ ...rest[0]!, label: null }]
        : rest,
    );
  };
  const several = prices.length > 1;

  return (
    <div className="space-y-3">
      {prices.map((price, index) => {
        const showLabel = several || price.label !== null;
        return (
          <div key={index} className="space-y-2">
            <div className="flex items-end gap-2 sm:gap-3">
              {showLabel && (
                <TextField
                  value={price.label ?? ""}
                  onChange={(label) => set(index, { label })}
                  className="min-w-0 flex-1"
                  autoFocus={!several && price.label === ""}
                >
                  <Label>Omschrijving</Label>
                  <Input placeholder={index === 0 ? "Toegang" : "Per ploeg"} />
                </TextField>
              )}
              <NumberField
                value={price.amount}
                onChange={(amount) =>
                  set(index, { amount: Number.isFinite(amount) ? amount : 0 })
                }
                minValue={0}
                step={0.5}
                formatOptions={{ style: "currency", currency: "EUR" }}
                className={showLabel ? "w-32 shrink-0" : "w-40"}
              >
                <Label>Bedrag</Label>
                <NumberField.Group>
                  <NumberField.Input />
                </NumberField.Group>
              </NumberField>
              <Button
                isIconOnly
                variant="ghost"
                aria-label="Prijs verwijderen"
                onPress={() => removeAt(index)}
                className="shrink-0"
              >
                <X className="size-4" />
              </Button>
            </div>
            {/* A line under the price, e.g. "Of neem je eigen koek en drank mee". */}
            {price.note != null ? (
              <TextField
                value={price.note}
                onChange={(note) => set(index, { note })}
                autoFocus={price.note === ""}
              >
                <Label>Toelichting</Label>
                <Input placeholder="Of neem je eigen koek en drank mee" />
              </TextField>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onPress={() => set(index, { note: "" })}
              >
                Toelichting toevoegen
              </Button>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2">
        {prices.length === 0 && (
          <>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => onChange([{ label: null, amount: 0 }])}
            >
              Gratis
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => onChange([{ label: null, amount: 5 }])}
            >
              <Plus className="size-4" aria-hidden="true" />
              Prijs
            </Button>
          </>
        )}
        {prices.length === 1 && prices[0]!.label === null && (
          <Button
            variant="ghost"
            size="sm"
            onPress={() => set(0, { label: "" })}
          >
            Omschrijving toevoegen
          </Button>
        )}
        {prices.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onPress={() =>
              onChange([
                ...prices.map((p) =>
                  p.label === null ? { ...p, label: "" } : p,
                ),
                { label: "", amount: 0 },
              ])
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            Nog een prijs
          </Button>
        )}
      </div>
    </div>
  );
}

function LinkEditor({
  links,
  onChange,
  errors,
}: {
  links: EventInput["links"];
  onChange: (links: EventInput["links"]) => void;
  errors: Record<string, string>;
}) {
  const set = (index: number, patch: Partial<EventInput["links"][number]>) =>
    onChange(links.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  const fileInput = useRef<HTMLInputElement>(null);
  const { startUpload, isUploading } = useUploadThing("fileUploader", {
    onClientUploadComplete: (files) => {
      const file = files[0];
      if (!file) return;
      onChange([
        ...links,
        { label: file.name.replace(/\.[a-z0-9]+$/i, ""), url: file.ufsUrl },
      ]);
      toast.success("Bijlage toegevoegd");
    },
    onUploadError: (error) =>
      uploadErrorToast(error, "Kies een PDF tot 8 MB of een foto tot 4 MB."),
  });

  return (
    <div className="space-y-4">
      {links.map((link, index) => (
        <div
          key={index}
          className="grid items-end gap-3 sm:grid-cols-[1fr_12rem_auto]"
        >
          <TextField
            value={link.url}
            onChange={(url) =>
              set(index, {
                url,
                label:
                  !link.label || link.label === guessLinkLabel(link.url)
                    ? guessLinkLabel(url)
                    : link.label,
              })
            }
            isInvalid={Boolean(errors[`links.${index}.url`])}
          >
            <Label>Link</Label>
            <Input type="url" placeholder="https://www.facebook.com/events/…" />
            {errors[`links.${index}.url`] && (
              <ErrorText>{errors[`links.${index}.url`]}</ErrorText>
            )}
          </TextField>
          <TextField
            value={link.label}
            onChange={(label) => set(index, { label })}
          >
            <Label>Knoptekst</Label>
            <Input placeholder="Facebook-evenement" />
          </TextField>
          <Button
            isIconOnly
            variant="ghost"
            aria-label="Link verwijderen"
            onPress={() => onChange(links.filter((_, i) => i !== index))}
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        size="sm"
        onPress={() => onChange([...links, { label: "", url: "" }])}
      >
        <Plus className="size-4" aria-hidden="true" />
        Link toevoegen
      </Button>
      <Button
        variant="secondary"
        size="sm"
        isPending={isUploading}
        onPress={() => fileInput.current?.click()}
        className="ml-2"
      >
        <Paperclip className="size-4" aria-hidden="true" />
        Bestand uploaden
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept="application/pdf,image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void startUpload([file]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function emptyException(date: string): EventExceptionInput {
  return {
    date,
    cancelled: false,
    excludedAgeGroupIds: [],
    note: null,
    title: null,
    startTime: null,
    endTime: null,
    locationId: null,
    location: null,
  };
}

function normalizeRule(rule: Recurrence): Recurrence {
  return { ...rule, interval: Math.max(1, rule.interval || 1) };
}

function maxDay(a: string, b: string) {
  return a > b ? a : b;
}

function uniqueTitles(occurrences: Occurrence[]) {
  return [...new Set(occurrences.map((o) => o.event.title))].join(" en ");
}

function nthWeekdayLabel(day: string) {
  const nth = Math.min(Math.ceil(Number(day.slice(8, 10)) / 7), 5);
  const ordinal = ["eerste", "tweede", "derde", "vierde", "laatste"][nth - 1];
  return `${ordinal} ${WEEKDAYS[weekday(day)]}`;
}

/** The draft as a stored event, so previews use the exact public logic. */
function toRecord(
  draft: EventInput,
  id: number,
  locations: PlaceRecord[],
  ageGroups: AgeGroupRecord[],
): EventRecord | null {
  if (!draft.startDay) return null;
  let instants: { startDate: Date; endDate: Date | null };
  try {
    instants = inputInstants({
      ...draft,
      startTime: draft.allDay ? null : (draft.startTime ?? "00:00"),
    });
  } catch {
    return null;
  }
  const byId = new Map(locations.map((l) => [l.id, l]));
  return {
    id,
    title: draft.title || "Zonder titel",
    description: draft.description,
    ...instants,
    allDay: draft.allDay,
    recurrence: draft.recurrence ? normalizeRule(draft.recurrence) : null,
    yieldsToEvents: draft.yieldsToEvents,
    replacesRecurring: draft.replacesRecurring,
    replacesWeekend: draft.replacesWeekend,
    isSpecialSunday: draft.isSpecialSunday,
    status: draft.status,
    isPublished: draft.isPublished,
    locationId: draft.locationId,
    location: draft.location,
    savedLocation: draft.locationId
      ? (byId.get(draft.locationId) ?? null)
      : null,
    prices: draft.prices.map((p) => ({
      label: p.label,
      amount: p.amount,
      note: p.note ?? null,
    })),
    registration: draft.registration,
    registrationInfo: draft.registrationInfo,
    registrationUrl: draft.registrationUrl,
    signUpDeadline: null,
    capacity: draft.capacity,
    isFull: draft.isFull,
    links: draft.links,
    groupTimes: draft.groupTimes,
    coverImageUrl: draft.coverImageUrl,
    showCover: draft.showCover,
    isCamp: draft.isCamp,
    ageGroups: ageGroups.filter((g) => draft.ageGroupIds.includes(g.id)),
    exceptions: draft.exceptions.map((e) => ({
      date: e.date,
      cancelled: e.cancelled,
      excludedAgeGroupIds: e.excludedAgeGroupIds,
      excludedGroups: ageGroups.filter((g) =>
        e.excludedAgeGroupIds.includes(g.id),
      ),
      note: e.note,
      title: e.title,
      startTime: e.startTime,
      endTime: e.endTime,
      locationId: e.locationId,
      location: e.location,
      savedLocation: e.locationId ? (byId.get(e.locationId) ?? null) : null,
    })),
  };
}

/** One-offs always get an explicit end day in the editor (the next one for a fuif). */
function withEndDay(input: EventInput): EventInput {
  if (input.recurrence || input.endDay) return input;
  const overnight =
    !input.allDay &&
    input.startTime !== null &&
    input.endTime !== null &&
    input.endTime <= input.startTime;
  return {
    ...input,
    endDay: overnight ? addDays(input.startDay, 1) : input.startDay,
  };
}

/**
 * The groups to offer, in the fixed order: what runs this year, plus the
 * whole afdeling when it's split (choosing "Tito's" means Tippers and
 * Toppers), plus anything already chosen.
 */
export function selectableGroups(groups: AgeGroupRecord[], chosen: number[]) {
  const tree = groupTree(groups);
  return tree.flatMap((node) => {
    const out: AgeGroupRecord[] = [];
    if (
      node.whole &&
      (node.whole.active || node.split || chosen.includes(node.whole.id))
    ) {
      out.push(node.whole);
    }
    for (const half of node.halves) {
      if (half.active || chosen.includes(half.id)) out.push(half);
    }
    return out;
  });
}

export function GroupChips({
  groups,
  value,
  onChange,
  size = "md",
}: {
  groups: AgeGroupRecord[];
  value: number[];
  onChange: (ids: number[]) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {groups.map((group) => {
        const selected = value.includes(group.id);
        const half = group.gender !== null && group.afdeling !== "andere";
        return (
          <button
            key={group.id}
            type="button"
            aria-pressed={selected}
            onClick={() =>
              onChange(
                selected
                  ? value.filter((g) => g !== group.id)
                  : [...value, group.id],
              )
            }
            className={cn(
              "press inline-flex items-center gap-2 rounded-full border font-medium transition-colors",
              size === "md" ? "min-h-11 px-4 text-sm" : "min-h-9 px-3 text-sm",
              half && "border-dashed",
              selected
                ? "border-ink bg-ink text-paper border-solid"
                : "border-ink/15 hover:border-ink/40",
            )}
          >
            <AgeGroupDot color={group.color} />
            {group.name}
          </button>
        );
      })}
    </div>
  );
}

function GroupTimesEditor({
  value,
  onChange,
  groups,
}: {
  value: EventInput["groupTimes"];
  onChange: (value: EventInput["groupTimes"]) => void;
  groups: AgeGroupRecord[];
}) {
  const set = (
    index: number,
    patch: Partial<EventInput["groupTimes"][number]>,
  ) => onChange(value.map((t, i) => (i === index ? { ...t, ...patch } : t)));
  return (
    <div className="space-y-4">
      {value.map((rule, index) => (
        <div
          key={index}
          className="border-ink/10 space-y-3 rounded-xl border p-3 sm:p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium">Andere uren voor</p>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Andere uren verwijderen"
              onPress={() => onChange(value.filter((_, i) => i !== index))}
            >
              <X className="size-4" />
            </Button>
          </div>
          <GroupChips
            size="sm"
            groups={groups}
            value={rule.ageGroupIds}
            onChange={(ageGroupIds) => set(index, { ageGroupIds })}
          />
          <div className="grid grid-cols-2 gap-3">
            <TimeInput
              label="Van"
              value={rule.startTime}
              onChange={(startTime) => set(index, { startTime })}
              description="Leeg: zelfde begin"
            />
            <TimeInput
              label="Tot"
              value={rule.endTime}
              onChange={(endTime) => set(index, { endTime })}
            />
          </div>
        </div>
      ))}
      <Button
        size="sm"
        variant="ghost"
        onPress={() =>
          onChange([
            ...value,
            { ageGroupIds: [], startTime: null, endTime: null },
          ])
        }
      >
        <Plus className="size-4" aria-hidden="true" />
        Andere uren voor sommige afdelingen
      </Button>
    </div>
  );
}

/**
 * Pick a saved place, or type any other address. A typed address can also be
 * kept in the list (not by default: most are one-offs).
 */
function PlacePicker({
  draft,
  update,
}: {
  draft: EventInput;
  update: (patch: Partial<EventInput>) => void;
}) {
  const [mode, setMode] = useState<"saved" | "other">(
    draft.locationId === null && draft.location ? "other" : "saved",
  );
  const keep = Boolean(draft.newLocation);

  const tab = (value: "saved" | "other", label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={mode === value}
      onClick={() => {
        setMode(value);
        if (value === "saved") update({ location: null, newLocation: null });
        else update({ locationId: null });
      }}
      className={cn(
        "min-h-9 rounded-full px-4 text-sm font-medium transition-colors",
        mode === value
          ? "bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]"
          : "text-ink-soft hover:text-ink",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="max-w-md space-y-4">
      <div
        role="radiogroup"
        aria-label="Soort plaats"
        className="bg-ink/[0.05] inline-flex rounded-full p-1"
      >
        {tab("saved", "Vaste locatie")}
        {tab("other", "Ander adres")}
      </div>

      {mode === "saved" ? (
        <LocationSelect
          value={draft.locationId}
          onChange={(locationId) => update({ locationId, location: null })}
          placeholder="Locatie volgt"
        />
      ) : (
        <>
          <TextField
            value={draft.location ?? ""}
            onChange={(location) =>
              update({
                location: location || null,
                ...(keep && draft.newLocation
                  ? { newLocation: { ...draft.newLocation, name: location } }
                  : {}),
              })
            }
          >
            <Label>Plaats of adres</Label>
            <Input placeholder="Sporthal Houthulst, Markt 1" />
            <Description>De website maakt er een routelink van.</Description>
          </TextField>
          <Checkbox
            isSelected={keep}
            onChange={(on) =>
              update({
                newLocation: on
                  ? {
                      name: draft.location ?? "",
                      street: null,
                      postalCode: null,
                      city: null,
                    }
                  : null,
              })
            }
          >
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              Bewaar in de lijst met locaties
            </Checkbox.Content>
          </Checkbox>
          {keep && draft.newLocation && (
            <div className="border-ink/10 space-y-3 rounded-xl border p-3 sm:p-4">
              <TextField
                isRequired
                value={draft.newLocation.name}
                onChange={(name) =>
                  update({ newLocation: { ...draft.newLocation!, name } })
                }
              >
                <Label>Naam in de lijst</Label>
                <Input />
              </TextField>
              <TextField
                value={draft.newLocation.street ?? ""}
                onChange={(street) =>
                  update({ newLocation: { ...draft.newLocation!, street } })
                }
              >
                <Label>Straat en nummer</Label>
                <Input />
              </TextField>
              <div className="grid grid-cols-[6.5rem_1fr] gap-3">
                <TextField
                  value={draft.newLocation.postalCode ?? ""}
                  onChange={(postalCode) =>
                    update({
                      newLocation: { ...draft.newLocation!, postalCode },
                    })
                  }
                >
                  <Label>Postcode</Label>
                  <Input inputMode="numeric" />
                </TextField>
                <TextField
                  value={draft.newLocation.city ?? ""}
                  onChange={(city) =>
                    update({ newLocation: { ...draft.newLocation!, city } })
                  }
                >
                  <Label>Gemeente</Label>
                  <Input />
                </TextField>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
