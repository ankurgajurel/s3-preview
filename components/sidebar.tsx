import Link from "next/link";
import { getServerBuckets } from "@/lib/actions";
import { getServerCredentials } from "@/lib/server-storage";

interface SidebarProps {
  activeBucket?: string;
}

export default async function Sidebar({ activeBucket }: SidebarProps) {
  const credentials = await getServerCredentials();

  if (!credentials) {
    return (
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4">
          <p className="text-sm text-gray-500">No credentials found</p>
        </div>
      </div>
    );
  }

  const result = await getServerBuckets();

  return (
    <div
      className="w-64 bg-white border-r border-gray-200 flex flex-col h-[calc(100vh-4rem)]"
    >
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
          S3 Buckets
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {result.error ? (
          <div className="p-4">
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {result.error}
            </div>
          </div>
        ) : result.buckets && result.buckets.length > 0 ? (
          <div className="py-2">
            {result.buckets.map((bucket) => (
              <Link
                key={bucket.name}
                href={`/browse/${bucket.name}`}
                className={`block px-4 py-2 text-sm transition-colors ${
                  activeBucket === bucket.name
                    ? "bg-gray-200 text-gray-700 border-r-2 border-gray-500"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center">
                  <svg
                    className={`h-4 w-4 mr-3 ${
                      activeBucket === bucket.name
                        ? "text-gray-600"
                        : "text-gray-400"
                    }`}
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{bucket.name}</div>
                    {bucket.creationDate && (
                      <div className="text-xs text-gray-500 truncate">
                        {bucket.creationDate.toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-4">
            <p className="text-sm text-gray-500">No buckets found</p>
          </div>
        )}
      </div>

      {/* User Info Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium">Access Key:</span>
            <span className="font-mono">
              ***{credentials.accessKeyId.slice(-4)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Region:</span>
            <span className="font-mono">{credentials.region}</span>
          </div>
        </div>
        <Link
          href="/settings"
          className="mt-2 text-xs text-blue-600 hover:text-blue-800 block"
        >
          Change Settings
        </Link>
      </div>
    </div>
  );
}
