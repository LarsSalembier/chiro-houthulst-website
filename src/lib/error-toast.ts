import { toast } from "@heroui/react";

/**
 * Error toast that stays until dismissed and offers a retry of the failed
 * action, so a failed save never silently disappears.
 */
export function errorToast(description: string, retry: () => unknown) {
  const id = toast.danger("Fout", {
    description,
    timeout: 0,
    actionProps: {
      children: "Opnieuw proberen",
      onPress: () => {
        toast.close(id);
        void retry();
      },
    },
  });
}
