"use client";

export default function ConfirmDeleteForm({
  action,
  hidden,
  label = "ลบ",
  confirmText = "ลบ?",
  className = "btn-danger !py-1 !px-2 text-xs",
}: {
  action: (formData: FormData) => Promise<void>;
  hidden: Record<string, string | number>;
  label?: string;
  confirmText?: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
    >
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button className={className}>{label}</button>
    </form>
  );
}
