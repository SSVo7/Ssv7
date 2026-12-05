A message on `surface-field` with a round status icon, a one-word title and an optional line of detail. Status never relies on color alone: `success` shows a check and the word Success, `danger` and `warning` show an alert mark and the words Error and Warning, `info` an i. The consumer provides `status`, optional `title` and detail text; pass `onClose` to add a dismiss button. Errors use `role="alert"`, the rest `role="status"`.

Do: keep detail to one sentence. Don't: auto-dismiss errors.
