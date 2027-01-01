import { mask } from "./mask.ts";

export function requestIssue(text: string, follow = false) {
  const value = mask(text.trim());
  if (follow ? !/[\p{L}\p{N}]/u.test(value) : !/\p{L}/u.test(value))
    return follow
      ? "Describe what changed, such as a new delivery date."
      : "Describe the project in words, for example “Design a logo”.";
  return "";
}

// Native maxlength silently cuts pasted exclusions and deadlines.
export function exceedsLimit(
  field: Pick<
    HTMLTextAreaElement,
    "value" | "selectionStart" | "selectionEnd" | "maxLength"
  >,
  pasted: string,
) {
  return (
    field.value.length -
      (field.selectionEnd - field.selectionStart) +
      pasted.replace(/\r\n?/g, "\n").length >
    field.maxLength
  );
}

export function checkFieldPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
  const field = e.currentTarget;
  if (!exceedsLimit(field, e.clipboardData.getData("text/plain"))) return;
  e.preventDefault();
  field.setCustomValidity(
    "Nothing pasted. Shorten the text to fit " +
      field.maxLength.toLocaleString("en-US") +
      " characters.",
  );
  field.reportValidity();
  field.setCustomValidity("");
}
