"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MB = 1024 * 1024;

type FileDropzoneProps = {
  id: string;
  name: string;
  label?: string;
  helpText?: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
};

export function FileDropzone({
  id,
  name,
  label = "Choose documents (optional)",
  helpText = "PDF, Word, JPEG, PNG or TIFF · Up to 10 files · 15 MB per file · 25 MB total",
  files,
  onFilesChange,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const helpId = `${id}-help`;

  function addFiles(incoming: File[]) {
    onFilesChange([...files, ...incoming]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeFile(index: number) {
    onFilesChange(files.filter((_, i) => i !== index));
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={cn(
          "relative grid min-h-[13rem] cursor-pointer place-items-center border-2 border-dashed border-[#809094] bg-[#faf9f5] p-8 text-center",
          "max-[560px]:min-h-[9rem] max-[560px]:p-[0.85rem]",
          "has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-rs-ink has-[input:focus-visible]:outline-offset-[3px]",
          dragOver && "border-rs-red bg-[#fff4ef]",
        )}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          setDragOver(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="file"
          multiple
          aria-label={label}
          aria-describedby={helpId}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.tif,.tiff"
          className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
          onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
        />
        <strong>{label}</strong>
        <span className="block text-rs-soft">Tap to select or drag and drop files here</span>
        <small id={helpId} className="block text-rs-soft">
          {helpText}
        </small>
      </label>
      {files.length > 0 && (
        <ul aria-live="polite" className="m-0 mt-[0.8rem] list-none p-0">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-[0.65rem] border-b border-rs-line py-[0.45rem] text-[0.84rem]"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {file.name} · {(file.size / MB).toFixed(2)} MB
              </span>
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={`Remove ${file.name}`}
                className="min-h-11 flex-none cursor-pointer border border-rs-ink bg-rs-cream px-3 py-[0.4rem] font-sans text-rs-ink"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
