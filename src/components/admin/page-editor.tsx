"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Description,
  Input,
  Label,
  Modal,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { ColorChoice } from "~/components/admin/color-choice";
import { ImageUpload } from "~/components/admin/image-upload";
import { AFDELINGEN } from "~/features/age-groups/chiro";
import {
  BRAND_COLOR,
  contrastWithWhite,
  previewBrandColor,
} from "~/features/settings/brand";
import { PageEditContext, type PageEdit } from "~/components/edit/editable";
import type { SiteSettings } from "~/features/settings/schema";
import { errorToast } from "~/lib/error-toast";
import { saveSettings } from "~/app/(app)/beheer/settings-actions";

type Draft = Record<string, unknown>;

const pick = (s: SiteSettings, fields: readonly (keyof SiteSettings)[]) =>
  Object.fromEntries(fields.map((k) => [k, s[k]])) as Draft;

/** Lists are edited as new arrays, so compare by content. */
const same = (a: unknown, b: unknown) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * A public page, editable in place (homepage, Verzekering): texts become
 * fields where they stand, photos get a button. A bar at the bottom saves
 * or goes back. Saves only `fields`.
 */
export function PageEditor({
  initial,
  fields,
  canEdit,
  hint,
  children,
}: {
  initial: SiteSettings;
  fields: readonly (keyof SiteSettings)[];
  canEdit: boolean;
  /** What to tell the editor, in the bar. */
  hint: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => pick(initial, fields));
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const modal = useOverlayState();
  const dirty = fields.some((k) => !same(draft[k], saved[k]));

  // The theme colour shows on the whole page while choosing.
  const brand = fields.includes("brandColor")
    ? String(draft.brandColor ?? BRAND_COLOR)
    : null;
  useEffect(() => (brand ? previewBrandColor(brand) : undefined), [brand]);

  // Don't lose changes by closing the tab.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = useMemo<PageEdit | null>(
    () =>
      canEdit
        ? {
            draft,
            set: (field: string, value: unknown) =>
              setDraft((d) => ({ ...d, [field]: value })),
            choosePhoto: (field) => {
              setPhoto(field);
              modal.open();
            },
          }
        : null,
    [canEdit, draft, modal],
  );

  const save = async () => {
    setSaving(true);
    try {
      const patch = Object.fromEntries(
        fields
          .filter((k) => !same(draft[k], saved[k]))
          .map((k) => [k, draft[k]]),
      ) as Partial<SiteSettings>;
      // What these fields were when opened, to catch someone else's save.
      const base = Object.fromEntries(
        Object.keys(patch).map((k) => [k, saved[k as keyof typeof saved]]),
      ) as Partial<SiteSettings>;
      const result = await saveSettings(patch, base);
      if (!result.ok) {
        toast.danger("Niet opgeslagen", {
          description: Object.values(result.errors)[0],
        });
        return;
      }
      setSaved(draft);
      toast.success("Opgeslagen", {
        description: "De website toont het meteen.",
      });
      router.refresh();
    } catch (error) {
      errorToast("Opslaan mislukt", () => void save(), error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEditContext.Provider value={edit}>
      <div className="pb-28">{children}</div>

      {canEdit && brand && (
        <div className="fixed top-20 right-4 z-50 sm:right-6">
          <ColorChoice
            bubble
            label="Themakleur"
            value={brand}
            onChange={(color) =>
              setDraft((d) => ({ ...d, brandColor: color ?? BRAND_COLOR }))
            }
            used={[
              ...new Set([
                BRAND_COLOR,
                ...AFDELINGEN.flatMap((a) => (a.color ? [a.color] : [])),
              ]),
            ]}
            usedLabel="Bordeaux en de Chiro-kleuren"
            clearable={false}
          >
            <p className="text-sm font-medium">Themakleur</p>
            {contrastWithWhite(brand) < 4.5 && (
              <p className="text-danger text-xs">
                Witte tekst is moeilijk te lezen op deze kleur.
              </p>
            )}
            {brand !== BRAND_COLOR && (
              <Button
                size="sm"
                variant="ghost"
                onPress={() =>
                  setDraft((d) => ({ ...d, brandColor: BRAND_COLOR }))
                }
              >
                Terug naar bordeaux
              </Button>
            )}
          </ColorChoice>
        </div>
      )}

      <div className="border-ink/10 bg-paper/95 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Link
            href="/beheer"
            className="text-ink-soft hover:text-ink -my-2 inline-flex items-center gap-1.5 py-2 text-sm font-medium"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Websitebeheer
          </Link>
          <p className="text-ink-soft hidden flex-1 text-sm md:block">
            {canEdit ? hint : "Enkel beheerders passen deze pagina aan."}
          </p>
          {canEdit && (
            <div className="ml-auto flex items-center gap-2">
              {dirty && (
                <Button variant="ghost" onPress={() => setDraft(saved)}>
                  Ongedaan maken
                </Button>
              )}
              <Button
                variant="primary"
                isPending={saving}
                isDisabled={!dirty}
                onPress={() => void save()}
              >
                {dirty ? "Opslaan" : "Opgeslagen"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <Modal state={modal}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="md" scroll="inside">
            <Modal.Dialog>
              {({ close }) =>
                photo && (
                  <>
                    <Modal.CloseTrigger />
                    <Modal.Header>
                      <Modal.Heading>Foto wijzigen</Modal.Heading>
                    </Modal.Header>
                    <Modal.Body className="space-y-5">
                      <ImageUpload
                        label="Foto"
                        aspect={4 / 3}
                        value={(draft[photo] as string) || null}
                        onChange={(url) =>
                          url && setDraft((d) => ({ ...d, [photo]: url }))
                        }
                        removable={false}
                      />
                      <TextField
                        value={String(draft[`${photo}Alt`] ?? "")}
                        onChange={(alt) =>
                          setDraft((d) => ({ ...d, [`${photo}Alt`]: alt }))
                        }
                      >
                        <Label>Wat staat erop?</Label>
                        <Input />
                        <Description>
                          Voor wie de foto niet kan zien, en voor Google.
                        </Description>
                      </TextField>
                    </Modal.Body>
                    <Modal.Footer>
                      <Button variant="primary" onPress={close}>
                        Klaar
                      </Button>
                    </Modal.Footer>
                  </>
                )
              }
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </PageEditContext.Provider>
  );
}
