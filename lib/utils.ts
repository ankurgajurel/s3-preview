import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(size?: number) {
  if (!size) return "N/A";
  const units = ["B", "KB", "MB", "GB"];
  let unitIndex = 0;
  let fileSize = size;

  while (fileSize >= 1024 && unitIndex < units.length - 1) {
    fileSize /= 1024;
    unitIndex++;
  }

  return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
}

export function isPreviewable(key: string) {
  const ext = getFileExtension(key);
  const previewableExts = [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
    "svg",
    "pdf",
    "txt",
    "json",
    "csv",
    "md",
  ];
  return previewableExts.includes(ext);
}

export function isDirectory(key: string) {
  return key.endsWith("/");
}

export function getDisplayName(key: string, prefix: string) {
  const relativePath = key.startsWith(prefix) ? key.slice(prefix.length) : key;
  return isDirectory(relativePath) ? relativePath.slice(0, -1) : relativePath;
}

export function getFileExtension(key: string) {
  return key.split(".").pop()?.toLowerCase() || "";
}
