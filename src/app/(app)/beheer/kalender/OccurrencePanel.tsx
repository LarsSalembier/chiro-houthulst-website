"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Drawer, toast, type useOverlayState } from "@heroui/react";
import { AgeGroupDot } from "~/features/calendar/age-group-dot";
import {
  formatAgeGroups,
  formatCancelled,
  formatEventDate,
  formatExcluded,
  formatPlaceName,
} from "~/features/calendar/format";
import type { EventExceptionInput } from "~/features/calendar/input";
import type {
  AgeGroupRecord,
  Occurrence,
} from "~/features/calendar/occurrences";
import { errorToast } from "~/lib/error-toast";
import { clearException, saveException } from "./actions";
import { ExceptionFields, selectableGroups } from "./event-editor";

/**
 * What a click in the calendar opens: the activity at a glance, and for a
 * date of a series (a Chirozondag) the controls for just that date.
 */
export function OccurrencePanel({
  state,
  occurrence: o,
  ageGroups,
}: {
  state: ReturnType<typeof useOverlayState>;
  occurrence: Occurrence;
  ageGroups: AgeGroupRecord[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [local, setLocal] = useState<EventExceptionInput>(() => ({
    date: o.date,
    cancelled: o.exception?.cancelled ?? false,
    excludedAgeGroupIds: o.exception?.excludedAgeGroupIds ?? [],
    note: o.exception?.note ?? null,
    title: o.exception?.title ?? null,
    startTime: o.exception?.startTime ?? null,
    endTime: o.exception?.endTime ?? null,
    locationId: o.exception?.locationId ?? null,
    location: o.exception?.location ?? null,
  }));
  const set = (patch: Partial<EventExceptionInput>) =>
    setLocal((l) => ({ ...l, ...patch }));

  const run = async (action: () => Promise<void>, done: string) => {
    setSaving(true);
    try {
      await action();
      toast.success(done);
      state.close();
      router.refresh();
    } catch {
      errorToast("Opslaan mislukt", () => void run(action, done));
    } finally {
      setSaving(false);
    }
  };

  const status = o.replacedBy
    ? `Vervangen door ${o.replacedBy.title}`
    : o.cancelled
      ? formatCancelled(o)
      : formatExcluded(o, ageGroups);

  return (
    <Drawer state={state}>
      <Drawer.Backdrop>
        <Drawer.Content placement="right" className="w-[min(30rem,100vw)]">
          <Drawer.Dialog className="h-full">
            <Drawer.CloseTrigger />
            <Drawer.Header>
              <Drawer.Heading className="font-display text-2xl leading-tight font-bold">
                {o.title}
              </Drawer.Heading>
              <p className="text-ink-soft">
                {formatEventDate(o, { withYear: true })}
              </p>
            </Drawer.Header>
            <Drawer.Body className="space-y-6">
              <dl className="divide-ink/10 border-ink/10 divide-y border-y text-sm">
                <Row label="Waar">{formatPlaceName(o)}</Row>
                <Row label="Voor wie">
                  {o.event.ageGroups.length === 0 ? (
                    formatAgeGroups([])
                  ) : (
                    <span className="flex flex-wrap gap-x-3 gap-y-1">
                      {o.event.ageGroups.map((g) => (
                        <span
                          key={g.id}
                          className="inline-flex items-center gap-1.5"
                        >
                          <AgeGroupDot color={g.color} />
                          {g.name}
                        </span>
                      ))}
                    </span>
                  )}
                </Row>
                {status && <Row label="Deze datum">{status}</Row>}
                {!o.event.isPublished && (
                  <Row label="Status">Concept, nog niet op de website</Row>
                )}
              </dl>

              {o.isRecurring && !o.replacedBy && (
                <section aria-labelledby="deze-datum" className="space-y-5">
                  <h3
                    id="deze-datum"
                    className="font-display text-lg leading-tight font-bold"
                  >
                    Enkel deze datum aanpassen
                  </h3>
                  <ExceptionFields
                    value={local}
                    onChange={set}
                    allDay={o.allDay}
                    ageGroups={selectableGroups(
                      ageGroups,
                      local.excludedAgeGroupIds,
                    )}
                  />
                </section>
              )}
            </Drawer.Body>
            <Drawer.Footer className="flex-wrap">
              <Link
                href={`/beheer/kalender/${o.event.id}`}
                className="text-ink-soft hover:text-ink mr-auto inline-flex min-h-10 items-center text-sm font-medium"
              >
                {o.isRecurring ? "Hele reeks bewerken" : "Bewerken"}
              </Link>
              {o.isRecurring && !o.replacedBy && (
                <>
                  {o.exception && (
                    <Button
                      variant="ghost"
                      isDisabled={saving}
                      onPress={() =>
                        void run(
                          () => clearException(o.event.id, o.date),
                          "Datum staat weer zoals de reeks",
                        )
                      }
                    >
                      Zoals de reeks
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    isPending={saving}
                    onPress={() =>
                      void run(
                        () => saveException(o.event.id, local),
                        "Datum opgeslagen",
                      )
                    }
                  >
                    Datum opslaan
                  </Button>
                </>
              )}
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-3 py-2.5">
      <dt className="text-ink-soft">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
