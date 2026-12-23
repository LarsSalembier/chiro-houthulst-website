"use client";

import { useState } from "react";
import {
  Button,
  Checkbox,
  Description,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import { FormSection } from "~/components/admin/fields";
import { errorToast } from "~/lib/error-toast";
import type { SeedPart, SeedReport } from "~/server/seed/run.ts";
import { seedProduction } from "./actions";

const PARTS: { id: SeedPart; label: string; description: string }[] = [
  {
    id: "algemeen",
    label: "Algemeen",
    description:
      "E-mail, telefoon (uit het leidingsbestand), socials, de teksten en foto's van de homepage en de verzekeringspagina. Vult enkel lege velden in.",
  },
  {
    id: "afdelingen",
    label: "Afdelingen",
    description:
      "Welke afdelingen dit jaar lopen (Rakkers en Kwiks apart), met hun leerjaren.",
  },
  {
    id: "leiding",
    label: "Leiding 2026–2027",
    description:
      "Iedereen uit het leidingsbestand, met foto, afdeling en kaartje, plus de groepsfoto's. Leiding die niet in het bestand staat, wordt niet-actief.",
  },
  {
    id: "locaties",
    label: "Locaties",
    description: "Het Chiroheem en de andere vaste plaatsen.",
  },
  {
    id: "galerij",
    label: "Galerij",
    description:
      "De vaste foto's voor de carrousel. Groepsfoto's van de leiding komen enkel in de galerij om uit te kiezen, niet in de carrousel.",
  },
  {
    id: "kalender",
    label: "Kalender van dit Chirojaar",
    description:
      "De Chirozondagen met vakanties en alle activiteiten. Wat er al staat (zelfde titel en dag) wordt overgeslagen.",
  },
];

export function SeedForm() {
  const [parts, setParts] = useState<SeedPart[]>(["afdelingen", "leiding"]);
  const [confirm, setConfirm] = useState("");
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<SeedReport | null>(null);

  const run = async () => {
    setRunning(true);
    try {
      setReport(await seedProduction(parts, confirm, file?.text ?? null));
      setConfirm("");
    } catch (error) {
      errorToast(
        error instanceof Error ? error.message : "De seed mislukte",
        () => void run(),
        error,
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <FormSection
        title="Seed op deze database"
        description="Vult aan wat ontbreekt. Er wordt niets verwijderd, en wat iemand zelf invulde blijft staan."
        className="border-t-0 pt-0"
      >
        <div className="space-y-4">
          {PARTS.map((part) => (
            <Checkbox
              key={part.id}
              isSelected={parts.includes(part.id)}
              onChange={(on) =>
                setParts((list) =>
                  on ? [...list, part.id] : list.filter((p) => p !== part.id),
                )
              }
            >
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <span>
                  <Label>{part.label}</Label>
                  <Description>{part.description}</Description>
                </span>
              </Checkbox.Content>
            </Checkbox>
          ))}
        </div>
        {parts.includes("leiding") && (
          <div>
            <p className="text-sm font-medium">Leidingsbestand</p>
            <p className="text-ink-soft mt-1 text-sm">
              seed-data/leiding.json op je computer. Het staat niet in git, want
              de code is openbaar.
            </p>
            <label className="press border-ink/15 hover:border-ink/40 mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium">
              {file ? file.name : "Bestand kiezen"}
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) {
                    void chosen
                      .text()
                      .then((text) => setFile({ name: chosen.name, text }));
                  }
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        )}
        <div className="max-w-xs">
          <TextField value={confirm} onChange={setConfirm}>
            <Label>Typ seed om te bevestigen</Label>
            <Input autoComplete="off" />
          </TextField>
        </div>
        <div>
          <Button
            type="submit"
            variant="danger"
            isPending={running}
            isDisabled={
              parts.length === 0 ||
              confirm.trim().toLowerCase() !== "seed" ||
              (parts.includes("leiding") && !file)
            }
          >
            Seed uitvoeren
          </Button>
        </div>
        {report && (
          <dl className="divide-ink/10 border-ink/10 divide-y border-y text-sm">
            {Object.entries(report).map(([part, line]) => (
              <div key={part} className="flex gap-4 py-2">
                <dt className="w-24 shrink-0 font-medium capitalize">{part}</dt>
                <dd className="text-ink-soft">{line}</dd>
              </div>
            ))}
          </dl>
        )}
      </FormSection>
    </form>
  );
}
