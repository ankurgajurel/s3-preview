import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerBuckets } from "@/lib/actions";
import { getServerCredentials } from "@/lib/server-storage";
import Navbar from "@/components/navbar";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  searchParams: Promise<{ success?: string }>;
}

export default async function Home({ searchParams }: Props) {
  const { success } = await searchParams;
  // Check if user has credentials
  const credentials = await getServerCredentials();
  if (!credentials) {
    redirect("/settings");
  }

  const result = await getServerBuckets();

  if (result.error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="p-6">
          {success && (
            <div className="mb-4 p-3 rounded-md bg-green-50 text-green-800">
              {success}
            </div>
          )}
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {result.error}
          </div>
        </div>
      </div>
    );
  }

  const buckets = result.buckets || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="p-6">
        {success && (
          <div className="mb-4 p-3 rounded-md bg-green-50 text-green-800">
            {success}
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Your S3 Buckets
          </h2>
          <p className="text-gray-600">
            Select a bucket to browse its contents
          </p>
        </div>

        {buckets.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-500">No buckets found</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {buckets.map((bucket) => (
              <Card key={bucket.name}>
                <Link href={`/browse/${bucket.name}`} className="block">
                  <CardContent className="">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg
                          className="h-8 w-8 text-blue-600"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z" />
                        </svg>
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {bucket.name}
                        </h3>
                        {bucket.creationDate && (
                          <p className="mt-1 text-sm text-gray-500">
                            Created: {bucket.creationDate.toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="ml-2">
                        <svg
                          className="h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
