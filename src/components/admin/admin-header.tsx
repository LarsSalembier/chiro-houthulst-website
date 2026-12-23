/** Title, one-line description and the page's main action. */
export function AdminHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 pt-10 pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl leading-tight font-bold tracking-tight">
          {title}
        </h1>
        <p className="text-ink-soft mt-2 text-lg">{description}</p>
      </div>
      {action}
    </div>
  );
}

/** Section heading inside an admin page. */
export function AdminSectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mt-12 mb-4 flex items-end justify-between gap-4 first:mt-0">
      <h2 className="font-display text-2xl leading-tight font-bold">{title}</h2>
      {action}
    </div>
  );
}
