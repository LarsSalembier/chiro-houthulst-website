"use client";

import {
  Button,
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  parseColor,
} from "@heroui/react";

/** HeroUI's colour picker, with the colours already in use one tap away. */
export function ColorChoice({
  label = "Kleur",
  value,
  onChange,
  used,
  usedLabel = "Kleuren van andere afdelingen",
  clearable = true,
  bubble = false,
  children,
}: {
  label?: string;
  value: string | null;
  onChange: (color: string | null) => void;
  used: string[];
  usedLabel?: string;
  /** Offer "Geen kleur". */
  clearable?: boolean;
  /** Just a round swatch as the button (the live editors' corner). */
  bubble?: boolean;
  /** Extra content at the bottom of the picker. */
  children?: React.ReactNode;
}) {
  return (
    <div>
      {!bubble && <p className="mb-2 text-sm font-medium">{label}</p>}
      <div className="flex items-center gap-3">
        <ColorPicker
          value={parseColor(value ?? "#888888")}
          onChange={(color) => onChange(color.toString("hex").toLowerCase())}
        >
          {bubble ? (
            <ColorPicker.Trigger
              aria-label={label}
              className="press border-paper shadow-badge grid size-12 place-items-center rounded-full border-4"
              style={{ backgroundColor: value ?? undefined }}
            />
          ) : (
            <ColorPicker.Trigger className="border-ink/15 hover:border-ink/40 inline-flex min-h-10 items-center gap-2 rounded-full border py-1 pr-4 pl-1">
              {value ? (
                <ColorSwatch size="md" />
              ) : (
                <span className="border-ink/30 size-8 rounded-full border border-dashed" />
              )}
              <span className="text-sm font-medium">
                {value ? value.toUpperCase() : "Kies een kleur"}
              </span>
            </ColorPicker.Trigger>
          )}
          <ColorPicker.Popover className="w-64 space-y-3 p-3">
            <ColorArea
              aria-label="Kleur"
              className="max-w-full"
              colorSpace="hsb"
              xChannel="saturation"
              yChannel="brightness"
            >
              <ColorArea.Thumb />
            </ColorArea>
            <ColorSlider aria-label="Tint" channel="hue" colorSpace="hsb">
              <ColorSlider.Track>
                <ColorSlider.Thumb />
              </ColorSlider.Track>
            </ColorSlider>
            <ColorField aria-label="Hex-code">
              <ColorField.Group>
                <ColorField.Input />
              </ColorField.Group>
            </ColorField>
            {used.length > 0 && (
              <div>
                <p className="text-ink-soft mb-1.5 text-xs">{usedLabel}</p>
                <ColorSwatchPicker size="sm">
                  {used.map((color) => (
                    <ColorSwatchPicker.Item key={color} color={color}>
                      <ColorSwatchPicker.Swatch />
                    </ColorSwatchPicker.Item>
                  ))}
                </ColorSwatchPicker>
              </div>
            )}
            {children}
          </ColorPicker.Popover>
        </ColorPicker>
        {clearable && value && (
          <Button size="sm" variant="ghost" onPress={() => onChange(null)}>
            Geen kleur
          </Button>
        )}
      </div>
    </div>
  );
}
