"use client";

import { S3Object } from "@/lib/aws";
import { usePathname, useRouter } from "next/navigation";
import { formatFileSize, isPreviewable } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface FileTableRowProps {
  object: S3Object;
  pathArray: string[];
}

export function FileTableRow({ object, pathArray }: FileTableRowProps) {
  const pathname = usePathname();
  const router = useRouter();
  const displayName = object.key.split("/").pop();

  if (!displayName) return null;

  return (
    <tr
      key={object.key}
      className="hover:bg-gray-50 cursor-pointer"
      onClick={() => {
        router.push(
          `/browse/${pathArray.join(
            "/"
          )}?action=preview&file=${encodeURIComponent(displayName)}`
        );
      }}
    >
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        <div className="flex items-center">
          <svg
            className="h-5 w-5 mr-2 text-gray-400"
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
          {displayName}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {formatFileSize(object.size)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {object.lastModified?.toLocaleDateString() || "N/A"}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {isPreviewable(object.key) ? (
          <Button>Preview</Button>
        ) : (
          <span className="text-gray-400 mr-4">Preview N/A</span>
        )}
        <Link
          href={`/browse/${pathArray.join(
            "/"
          )}?action=download&file=${encodeURIComponent(displayName)}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Button>Download</Button>
        </Link>
      </td>
    </tr>
  );
}
