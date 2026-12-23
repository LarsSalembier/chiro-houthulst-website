"use client";

import { useState } from "react";
import { versionOf } from "~/lib/version";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Button,
  Description,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import { SwitchField } from "~/components/admin/fields";
import { ImageUpload } from "~/components/admin/image-upload";
import { ProfileFields } from "~/components/admin/profile-fields";
import { runningGroups, sortGroups } from "~/features/age-groups/chiro";
import { AgeGroupDot } from "~/features/calendar/age-group-dot";
import type { PersonWithAfdelingen } from "~/features/people/queries";
import {
  ROLE_LABELS,
  compareLeiding,
  type PersonRole,
} from "~/features/people/types";
import type { Account, AgeGroup } from "~/server/db/schema";
import { errorToast } from "~/lib/error-toast";
import { cn } from "~/lib/cn";
import {
  createPersonFromAccount,
  deleteAccount,
  deletePerson,
  linkAccount,
  savePerson,
  setSiteAdmin,
  unlinkAccount,
  type PersonInput,
} from "./actions";

const empty: PersonInput = {
  name: "",
  phone: null,
  email: null,
  photoUrl: null,
  note: null,
  birthYear: null,
  chiroSince: null,
  study: null,
  favoriteAdventure: null,
  favoriteSong: null,
  funFact: null,
  role: "leiding",
  roleSince: null,
  isAdmin: false,
  canEditAfdeling: true,
  canManageCalendar: false,
  canManageRentals: false,
  active: true,
  afdelingIds: [],
};

const ROLES: { id: PersonRole | "none"; label: string }[] = [
  { id: "hoofdleiding", label: "Hoofdleiding" },
  { id: "vb", label: "Volwassen begeleiding" },
  { id: "leiding", label: "Leiding" },
  { id: "none", label: "Geen functie" },
];

/** Suggest who a new login is: same e-mail, or same name. */
function suggestion(account: Account, people: PersonWithAfdelingen[]) {
  const email = account.email?.toLowerCase();
  const name = account.name?.toLowerCase();
  return (
    people.find((p) => email && p.email?.toLowerCase() === email) ??
    people.find((p) => name && p.name.toLowerCase() === name) ??
    null
  );
}

export function LeidingAdmin({
  initialPeople,
  accounts,
  groups,
  me,
  isSiteAdmin,
}: {
  initialPeople: PersonWithAfdelingen[];
  accounts: Account[];
  groups: AgeGroup[];
  me: string;
  isSiteAdmin: boolean;
}) {
  const router = useRouter();
  const [people, setPeople] = useState(initialPeople);
  const [editing, setEditing] = useState<PersonWithAfdelingen | null>(null);
  const [draft, setDraft] = useState<PersonInput>(empty);
  const [opens, setOpens] = useState(0);
  const [saving, setSaving] = useState(false);
  const modal = useOverlayState();

  const groupById = new Map(groups.map((g) => [g.id, g]));
  const pending = accounts.filter(
    (a) => a.status === "pending" && !a.isSiteAdmin,
  );
  const ignored = accounts.filter((a) => a.status === "ignored");
  const siteAdmins = accounts.filter((a) => a.isSiteAdmin);
  const accountsOf = (id: number) =>
    accounts.filter((a) => a.personId === id && a.status === "linked");

  const act = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
      router.refresh();
    } catch (error) {
      errorToast(
        error instanceof Error && error.message.length < 80
          ? error.message
          : "Dat lukte niet",
        () => void act(action, done),
        error,
      );
    }
  };

  const open = (person: PersonWithAfdelingen | null) => {
    setEditing(person);
    setOpens((n) => n + 1);
    setDraft(
      person
        ? {
            name: person.name,
            phone: person.phone,
            email: person.email,
            photoUrl: person.photoUrl,
            note: person.note,
            birthYear: person.birthYear,
            chiroSince: person.chiroSince,
            study: person.study,
            favoriteAdventure: person.favoriteAdventure,
            favoriteSong: person.favoriteSong,
            funFact: person.funFact,
            role: person.role,
            roleSince: person.roleSince,
            isAdmin: person.isAdmin,
            canEditAfdeling: person.canEditAfdeling,
            canManageCalendar: person.canManageCalendar,
            canManageRentals: person.canManageRentals,
            active: person.active,
            afdelingIds: person.afdelingIds,
          }
        : empty,
    );
    modal.open();
  };
  const set = (patch: Partial<PersonInput>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await savePerson(
        editing?.id ?? null,
        draft,
        editing ? versionOf(editing.updatedAt) : undefined,
      );
      setPeople((prev) => [...prev.filter((p) => p.id !== saved.id), saved]);
      modal.close();
      toast.success(`${saved.name} opgeslagen`);
      router.refresh();
    } catch (error) {
      errorToast(
        error instanceof Error && error.message.includes("beheerder")
          ? error.message
          : "Opslaan mislukt",
        () => void save(),
        error,
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (person: PersonWithAfdelingen) => {
    if (
      !confirm(
        `${person.name} verwijderen? Gekoppelde accounts wachten dan opnieuw op bevestiging. Zit iemand gewoon niet meer in de Chiro, zet die dan liever op “niet meer actief”.`,
      )
    )
      return;
    await act(async () => {
      await deletePerson(person.id);
      setPeople((prev) => prev.filter((p) => p.id !== person.id));
      modal.close();
    }, `${person.name} verwijderd`);
  };

  // Group the people the way the Chiro thinks about them.
  const active = people.filter((p) => p.active);
  const byRole = (role: PersonRole) => active.filter((p) => p.role === role);
  const leidingGroups = runningGroups(groups);
  const unassigned = active.filter(
    (p) =>
      p.role === "leiding" &&
      !p.afdelingIds.some((id) => leidingGroups.some((g) => g.id === id)),
  );
  const noRole = active.filter((p) => p.role === null);
  const inactive = people.filter((p) => !p.active);

  /** `under`: the afdeling this list is about; not repeated per person. */
  const row = (person: PersonWithAfdelingen, under: number | null = null) => {
    const rights = [
      (person.role === "hoofdleiding" ||
        person.role === "vb" ||
        person.isAdmin) &&
        "Beheerder",
      person.canManageCalendar && "Kalender",
      person.canManageRentals && "Verhuur",
      person.role === "leiding" &&
        person.afdelingIds.length > 0 &&
        !person.canEditAfdeling &&
        "Mag afdeling niet bewerken",
    ].filter(Boolean) as string[];
    const logins = accountsOf(person.id).length;
    return (
      <li key={person.id} className="flex items-center gap-3 py-3">
        <Avatar name={person.name} url={person.photoUrl} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{person.name}</p>
          <p className="text-ink-soft truncate text-sm">
            {[
              // Under an afdeling, say who is also hoofdleiding or VB.
              under !== null &&
                (person.role === "hoofdleiding" || person.role === "vb") &&
                ROLE_LABELS[person.role].one,
              person.afdelingIds
                .filter((id) => id !== under)
                .map((id) => groupById.get(id)?.name)
                .filter(Boolean)
                .join(", "),
              // Rights only mean something once they can log in.
              logins > 0 && rights.join(", "),
              logins === 0
                ? "nog geen account"
                : logins === 1
                  ? null
                  : `${logins} accounts`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <Button size="sm" variant="ghost" onPress={() => open(person)}>
          Bewerken
        </Button>
      </li>
    );
  };

  const section = (
    title: string,
    list: PersonWithAfdelingen[],
    under: number | null = null,
  ) =>
    list.length > 0 && (
      <div key={title}>
        <h3 className="text-ink-soft mt-6 mb-1 text-sm font-semibold">
          {title}
        </h3>
        <ul className="divide-ink/10 border-ink/10 divide-y border-y">
          {[...list].sort(compareLeiding).map((person) => row(person, under))}
        </ul>
      </div>
    );

  return (
    <div>
      {pending.length > 0 && (
        <>
          <AdminSectionHeader title="Nieuwe accounts" />
          <p className="text-ink-soft -mt-2 mb-4 max-w-2xl text-sm">
            Iemand logde in. Bevestig wie het is, dan krijgen ze de rechten die
            bij hun functie horen. Hoort iemand niet bij de Chiro, verwijder het
            account dan.
          </p>
          <ul className="divide-ink/10 border-ink/10 divide-y border-y">
            {pending.map((account) => {
              const match = suggestion(account, people);
              return (
                <li
                  key={account.clerkUserId}
                  className="flex flex-wrap items-center gap-3 py-3"
                >
                  <Avatar
                    name={account.name ?? account.email ?? "?"}
                    url={account.imageUrl}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {account.name ?? "Zonder naam"}
                    </p>
                    <p className="text-ink-soft truncate text-sm">
                      {account.email}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {match && (
                      <Button
                        size="sm"
                        variant="primary"
                        onPress={() =>
                          void act(
                            () => linkAccount(account.clerkUserId, match.id),
                            `Gekoppeld aan ${match.name}`,
                          )
                        }
                      >
                        Dit is {match.name}
                      </Button>
                    )}
                    <Select
                      aria-label="Koppel aan"
                      placeholder="Koppel aan…"
                      className="w-48"
                      onChange={(key) => {
                        if (key === "__new") {
                          void act(
                            () =>
                              createPersonFromAccount(
                                account.clerkUserId,
                                "leiding",
                              ),
                            "Toegevoegd als leiding",
                          );
                        } else if (key) {
                          void act(
                            () => linkAccount(account.clerkUserId, Number(key)),
                            "Gekoppeld",
                          );
                        }
                      }}
                    >
                      <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          <>
                            <ListBox.Item id="__new" textValue="Nieuwe leiding">
                              <span className="text-bordeaux font-medium">
                                + Nieuwe leiding
                              </span>
                            </ListBox.Item>
                            {sortByName(people).map((p) => (
                              <ListBox.Item
                                key={p.id}
                                id={String(p.id)}
                                textValue={p.name}
                              >
                                {p.name}
                                <ListBox.ItemIndicator />
                              </ListBox.Item>
                            ))}
                          </>
                        </ListBox>
                      </Select.Popover>
                    </Select>
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => {
                        if (
                          confirm(
                            `Het account van ${account.name ?? account.email} verwijderen? Ze kunnen dan niet meer inloggen.`,
                          )
                        ) {
                          void act(
                            () => deleteAccount(account.clerkUserId),
                            "Account verwijderd",
                          );
                        }
                      }}
                    >
                      Geen Chiro
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <AdminSectionHeader
        title="De leidingsploeg"
        action={
          <Button size="sm" variant="secondary" onPress={() => open(null)}>
            Persoon toevoegen
          </Button>
        }
      />
      {section(ROLE_LABELS.hoofdleiding.many, byRole("hoofdleiding"))}
      {section(ROLE_LABELS.vb.many, byRole("vb"))}
      {leidingGroups.map((g) =>
        section(
          g.name,
          active.filter(
            // Everyone who leads it, also hoofdleiding who are leiding too.
            (p) => p.afdelingIds.includes(g.id),
          ),
          g.id,
        ),
      )}
      {section("Leiding zonder afdeling", unassigned)}
      {section("Zonder functie", noRole)}
      {section("Niet meer actief", inactive)}

      {isSiteAdmin && (
        <>
          <AdminSectionHeader title="Websitebeheer" />
          <ul className="divide-ink/10 border-ink/10 divide-y border-y">
            {accounts
              .filter((a) => a.status !== "ignored")
              .map((a) => (
                <li
                  key={a.clerkUserId}
                  className="flex items-center gap-3 py-2.5"
                >
                  <Avatar name={a.name ?? a.email ?? "?"} url={a.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {a.name ?? a.email}
                      {a.clerkUserId === me && (
                        <span className="text-ink-soft ml-2 text-sm">
                          (jij)
                        </span>
                      )}
                    </p>
                    <p className="text-ink-soft truncate text-sm">
                      {a.personId
                        ? `Account van ${people.find((p) => p.id === a.personId)?.name ?? "?"}`
                        : a.email}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={a.isSiteAdmin ? "secondary" : "ghost"}
                    onPress={() =>
                      void act(
                        () => setSiteAdmin(a.clerkUserId, !a.isSiteAdmin),
                        a.isSiteAdmin
                          ? "Geen websitebeheerder meer"
                          : "Nu websitebeheerder",
                      )
                    }
                  >
                    {a.isSiteAdmin
                      ? "Websitebeheerder"
                      : "Maak websitebeheerder"}
                  </Button>
                </li>
              ))}
          </ul>
          {siteAdmins.length === 0 && (
            <p className="text-bordeaux mt-3 text-sm">
              Nog niemand is websitebeheerder; maak jezelf er een.
            </p>
          )}
          {ignored.length > 0 && (
            <>
              <h3 className="text-ink-soft mt-6 mb-1 text-sm font-semibold">
                Geen Chiro
              </h3>
              <ul className="divide-ink/10 border-ink/10 divide-y border-y">
                {ignored.map((a) => (
                  <li
                    key={a.clerkUserId}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {a.name ?? a.email}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() =>
                        void act(
                          () => deleteAccount(a.clerkUserId),
                          "Account verwijderd",
                        )
                      }
                    >
                      Account verwijderen
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <Modal state={modal} key={opens}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="md" scroll="inside">
            <Modal.Dialog>
              {({ close }) => (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void save();
                  }}
                >
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>
                      {editing ? editing.name : "Nieuwe persoon"}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField
                        isRequired
                        value={draft.name}
                        onChange={(name) => set({ name })}
                      >
                        <Label>Naam</Label>
                        <Input />
                      </TextField>
                      <Select
                        value={draft.role ?? "none"}
                        onChange={(key) =>
                          set({
                            role: key === "none" ? null : (key as PersonRole),
                          })
                        }
                      >
                        <Label>Functie</Label>
                        <Select.Trigger>
                          <Select.Value />
                          <Select.Indicator />
                        </Select.Trigger>
                        <Select.Popover>
                          <ListBox>
                            {ROLES.map((r) => (
                              <ListBox.Item
                                key={r.id}
                                id={r.id}
                                textValue={r.label}
                              >
                                {r.label}
                                <ListBox.ItemIndicator />
                              </ListBox.Item>
                            ))}
                          </ListBox>
                        </Select.Popover>
                      </Select>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium">
                        Geeft leiding aan
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {sortGroups(
                          groups.filter(
                            (g) => g.active || draft.afdelingIds.includes(g.id),
                          ),
                        ).map((g) => {
                          const on = draft.afdelingIds.includes(g.id);
                          return (
                            <button
                              key={g.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() =>
                                set({
                                  afdelingIds: on
                                    ? draft.afdelingIds.filter(
                                        (id) => id !== g.id,
                                      )
                                    : [...draft.afdelingIds, g.id],
                                })
                              }
                              className={cn(
                                "press inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium",
                                on
                                  ? "border-ink bg-ink text-paper"
                                  : "border-ink/15 hover:border-ink/40",
                              )}
                            >
                              <AgeGroupDot color={g.color} />
                              {g.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField
                        value={draft.phone ?? ""}
                        onChange={(phone) => set({ phone })}
                      >
                        <Label>Telefoon</Label>
                        <Input type="tel" />
                      </TextField>
                      <TextField
                        value={draft.email ?? ""}
                        onChange={(email) => set({ email })}
                      >
                        <Label>E-mail</Label>
                        <Input type="email" />
                      </TextField>
                    </div>
                    <TextField
                      value={draft.note ?? ""}
                      onChange={(note) => set({ note })}
                    >
                      <Label>Opmerking</Label>
                      <Input placeholder="Bel liefst na 18u" />
                      <Description>
                        Staat onder de naam bij Contact.
                      </Description>
                    </TextField>
                    <ImageUpload
                      label="Foto"
                      aspect={4 / 5}
                      value={draft.photoUrl ?? null}
                      onChange={(photoUrl) => set({ photoUrl })}
                    />

                    <fieldset>
                      <legend className="mb-1 text-sm font-medium">
                        Kaartje op de website
                      </legend>
                      <p className="text-ink-soft mb-4 text-sm">
                        Staat bij de afdeling. Leiding vult dit ook zelf in bij
                        Mijn gegevens.
                      </p>
                      <ProfileFields
                        value={draft}
                        onChange={set}
                        roleLabel={
                          draft.role === "hoofdleiding"
                            ? "Hoofdleiding"
                            : undefined
                        }
                      />
                    </fieldset>

                    <fieldset className="space-y-4">
                      <legend className="mb-2 text-sm font-medium">
                        Mag op de website
                      </legend>
                      <SwitchField
                        label="Alles beheren"
                        description={
                          draft.role === "hoofdleiding" || draft.role === "vb"
                            ? "Hoofdleiding en VB zijn altijd beheerder."
                            : "Ook gebruikers, afdelingen en gegevens."
                        }
                        isSelected={
                          draft.role === "hoofdleiding" ||
                          draft.role === "vb" ||
                          draft.isAdmin
                        }
                        onChange={(isAdmin) => set({ isAdmin })}
                      />
                      {draft.afdelingIds.length > 0 && (
                        <SwitchField
                          label="De eigen afdeling bewerken"
                          description="Uitleg, foto en activiteiten van de eigen afdeling."
                          isSelected={draft.canEditAfdeling}
                          onChange={(canEditAfdeling) =>
                            set({ canEditAfdeling })
                          }
                        />
                      )}
                      <SwitchField
                        label="De kalender beheren"
                        isSelected={draft.canManageCalendar}
                        onChange={(canManageCalendar) =>
                          set({ canManageCalendar })
                        }
                      />
                      <SwitchField
                        label="De verhuur beheren"
                        isSelected={draft.canManageRentals}
                        onChange={(canManageRentals) =>
                          set({ canManageRentals })
                        }
                      />
                      <SwitchField
                        label="Dit Chirojaar actief"
                        description="Uit: staat niet meer op de website en kan niet meer in het websitebeheer."
                        isSelected={draft.active}
                        onChange={(active) => set({ active })}
                      />
                    </fieldset>

                    {editing && accountsOf(editing.id).length > 0 && (
                      <div>
                        <p className="mb-1 text-sm font-medium">Accounts</p>
                        <ul className="space-y-1">
                          {accountsOf(editing.id).map((a) => (
                            <li
                              key={a.clerkUserId}
                              className="flex items-center justify-between gap-3 text-sm"
                            >
                              <span className="text-ink-soft truncate">
                                {a.email ?? a.name}
                              </span>
                              {a.clerkUserId !== me && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onPress={() =>
                                    void act(
                                      () => unlinkAccount(a.clerkUserId),
                                      "Losgekoppeld",
                                    )
                                  }
                                >
                                  Loskoppelen
                                </Button>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Modal.Body>
                  <Modal.Footer>
                    {editing && (
                      <Button
                        variant="danger-soft"
                        className="mr-auto"
                        onPress={() => void remove(editing)}
                      >
                        Verwijderen
                      </Button>
                    )}
                    <Button variant="ghost" onPress={close}>
                      Annuleren
                    </Button>
                    <Button variant="primary" type="submit" isPending={saving}>
                      Opslaan
                    </Button>
                  </Modal.Footer>
                </form>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}

function sortByName<T extends { name: string }>(list: T[]) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

function Avatar({ name, url }: { name: string; url: string | null }) {
  return url ? (
    <Image
      src={url}
      alt=""
      width={40}
      height={40}
      unoptimized
      className="size-10 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span className="bg-ink/[0.06] grid size-10 shrink-0 place-items-center rounded-full font-semibold">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
