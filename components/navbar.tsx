import Link from "next/link";
import { getServerCredentials } from "@/lib/server-storage";

interface NavbarProps {
  title?: string;
  showSettings?: boolean;
  breadcrumbs?: { name: string; path: string }[];
}

export default async function Navbar({
  title = "S3 Previewer",
  showSettings = true,
  breadcrumbs,
}: NavbarProps) {
  const credentials = await getServerCredentials();

  return (
    <div className="bg-white border-b border-gray-200 h-[4rem] grid items-center">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between container">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center">
              <svg
                className="h-8 w-8 mr-2"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z" />
              </svg>
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            </Link>

            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 1 && (
              <nav className="flex ml-4" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2">
                  {breadcrumbs.map((crumb, index) => (
                    <li key={crumb.path}>
                      <div className="flex items-center">
                        {index > 0 && (
                          <svg
                            className="h-4 w-4 text-gray-400 mr-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        )}
                        {index === breadcrumbs.length - 1 ? (
                          <span className="text-sm font-medium text-gray-900">
                            {crumb.name}
                          </span>
                        ) : (
                          <Link
                            href={crumb.path}
                            className="text-sm font-medium text-gray-500 hover:text-gray-700"
                          >
                            {crumb.name}
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {credentials && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">Region:</span>{" "}
                {credentials.region}
              </div>
            )}

            {showSettings && (
              <Link
                href="/settings"
                className="hover:opacity-50 text-sm font-medium"
              >
                Settings
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
