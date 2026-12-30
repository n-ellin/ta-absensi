import type { ReactNode } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const focusHeading = (heading: HTMLHeadingElement | null) => heading?.focus();

/** Wadah isi jurnal: modal di desktop, satu halaman penuh di HP bila `fullPage`. State isian ada di pemanggilnya. */
export function JournalDialog({ fullPage, stackedFooter = false, size = "md", title, footer, onClose, children }: {
  fullPage: boolean;
  stackedFooter?: boolean;
  size?: "sm" | "md";
  title: string;
  footer: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const phone = useMediaQuery("(max-width: 767.98px)");
  if (!phone || !fullPage)
    return <Modal open onClose={onClose} variant="dialog" size={size} title={title} footer={footer}>{children}</Modal>;

  return (
    <div className="journal-full-page">
      <h1 ref={focusHeading} tabIndex={-1}>{title}</h1>
      {children}
      <div className={`journal-full-page__foot${stackedFooter ? " journal-full-page__foot--stacked" : ""}`}>{footer}</div>
    </div>
  );
}
