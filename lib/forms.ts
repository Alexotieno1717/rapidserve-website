const MB = 1024 * 1024;

export function validateFiles(files: File[]): string {
  if (files.length > 10 || files.reduce((total, file) => total + file.size, 0) > 25 * MB)
    return "Upload up to 10 files and 25 MB total.";
  if (files.some((file) => !file.size || file.size > 15 * MB))
    return "Each file must be non-empty and no larger than 15 MB.";
  if (files.some((file) => !/\.(pdf|docx?|jpe?g|png|tiff?)$/i.test(file.name)))
    return "Upload PDF, Word, JPEG, PNG or TIFF files only.";
  return "";
}

/** Mirrors the legacy site's requestBody(): attach files as multipart, otherwise fall back to urlencoded. */
export function buildRequestBody(form: HTMLFormElement, files: File[]): FormData | URLSearchParams {
  const data = new FormData(form);
  data.delete("documents");
  for (const file of files) data.append("documents", file, file.name);
  if (files.some((file) => file.size > 0)) return data;
  data.delete("documents");
  return new URLSearchParams(data as unknown as Record<string, string>);
}

export function uploadNotice(count: number | undefined): string {
  if (!count) return "";
  return ` ${count} ${count === 1 ? "document was" : "documents were"} uploaded to our private request inbox.`;
}

export type SubmitResponse = {
  reference?: string;
  uploaded?: number;
  error?: string;
  sent?: boolean;
};

export async function postForm(action: string, body: FormData | URLSearchParams): Promise<SubmitResponse> {
  const response = await fetch(action, { method: "POST", body });
  const data = (await response.json()) as SubmitResponse;
  if (!response.ok) throw new Error(data.error || "The request could not be submitted.");
  return data;
}
