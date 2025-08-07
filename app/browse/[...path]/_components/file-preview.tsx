"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { generateSignedUrl } from "@/lib/actions";
import { loadCredentials } from "@/lib/storage";
import { Button } from "../../../../components/ui/button";
import { ChevronLeft } from "lucide-react";

interface FilePreviewProps {
  bucketName: string;
  fileKey: string;
  fileName: string;
  backPath: string;
  downloadPath: string;
}

export default function FilePreview({
  bucketName,
  fileKey,
  fileName,
  backPath,
  downloadPath,
}: FilePreviewProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [csvData, setCsvData] = useState<string[][] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFileUrl();
  }, [bucketName, fileKey]);

  const fetchFileUrl = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const credentials = loadCredentials();
      if (!credentials) {
        setError("No credentials found");
        return;
      }

      const result = await generateSignedUrl(credentials, bucketName, fileKey);

      if (result.error) {
        setError(result.error);
      } else if (result.url) {
        setFileUrl(result.url);

        if (isCsv()) {
          await fetchCsvData(result.url);
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load file");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCsvData = async (url: string) => {
    try {
      const response = await fetch(url);
      const text = await response.text();
      const rows = parseCsv(text);
      setCsvData(rows);
    } catch (error) {
      console.error("Failed to fetch CSV data:", error);
    }
  };

  const parseCsv = (text: string): string[][] => {
    const rows: string[][] = [];
    const lines = text.split("\n");

    for (const line of lines) {
      if (line.trim()) {
        const cells = line
          .split(",")
          .map((cell) => cell.trim().replace(/^"|"$/g, ""));
        rows.push(cells);
      }
    }

    return rows;
  };

  const getFileExtension = (fileName: string) => {
    return fileName.split(".").pop()?.toLowerCase() || "";
  };

  const isImage = () => {
    const ext = getFileExtension(fileName);
    return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
  };

  const isVideo = () => {
    const ext = getFileExtension(fileName);
    return ["mp4", "webm", "ogg", "mov"].includes(ext);
  };

  const isAudio = () => {
    const ext = getFileExtension(fileName);
    return ["mp3", "wav", "ogg", "flac"].includes(ext);
  };

  const isText = () => {
    const ext = getFileExtension(fileName);
    return [
      "txt",
      "json",
      "md",
      "xml",
      "yml",
      "yaml",
      "js",
      "ts",
      "jsx",
      "tsx",
      "css",
      "html",
    ].includes(ext);
  };

  const isCsv = () => {
    return getFileExtension(fileName) === "csv";
  };

  const isPdf = () => {
    return getFileExtension(fileName) === "pdf";
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">Loading preview...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (!fileUrl) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">No preview available</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{fileName}</h1>
        <div className="flex items-center gap-4">
          <Link href={downloadPath}>
            <Button>Download</Button>
          </Link>
          <Link href={backPath}>
            <Button>
              <ChevronLeft />
              Back to folder
            </Button>
          </Link>
        </div>
      </div>

      <div className="preview-container">
        {isImage() && (
          <img
            src={fileUrl}
            alt={fileName}
            className="max-w-full h-auto rounded-lg shadow-sm"
            style={{ maxHeight: "80vh" }}
          />
        )}

        {isVideo() && (
          <video
            src={fileUrl}
            controls
            className="max-w-full h-auto rounded-lg shadow-sm"
            style={{ maxHeight: "80vh" }}
          >
            Your browser does not support video playback.
          </video>
        )}

        {isAudio() && (
          <div className="p-8">
            <audio src={fileUrl} controls className="w-full">
              Your browser does not support audio playback.
            </audio>
          </div>
        )}

        {isPdf() && (
          <iframe
            src={fileUrl}
            className="w-full rounded-lg shadow-sm"
            style={{ height: "80vh" }}
            title="PDF Preview"
          />
        )}

        {isText() && (
          <div
            className="bg-gray-50 p-4 rounded-lg overflow-auto"
            style={{ maxHeight: "80vh" }}
          >
            <iframe
              src={fileUrl}
              className="w-full h-full border-none"
              style={{ minHeight: "60vh" }}
              title="Text Preview"
            />
          </div>
        )}

        {isCsv() && csvData && (
          <div
            className="bg-gray-50 p-4 rounded-lg overflow-auto"
            style={{ maxHeight: "80vh" }}
          >
            <table className="min-w-full divide-y divide-gray-300">
              <thead>
                {csvData[0] && (
                  <tr>
                    {csvData[0].map((header, index) => (
                      <th
                        key={index}
                        scope="col"
                        className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {csvData.slice(1).map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isImage() &&
          !isVideo() &&
          !isAudio() &&
          !isPdf() &&
          !isText() &&
          !isCsv() && (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                Preview not available
              </h3>
              <p className="mt-2 text-gray-500">
                This file type cannot be previewed in the browser.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
