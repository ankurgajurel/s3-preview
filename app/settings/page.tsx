import { Suspense } from "react";
import { getServerCredentials } from "@/lib/server-storage";
import { handleCredentialsForm } from "@/lib/actions";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";

interface Props {
  searchParams: Promise<{ error?: string; success?: string }>;
}

export default async function Settings({ searchParams }: Props) {
  const { error, success } = await searchParams;
  const credentials = await getServerCredentials();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="AWS S3 Settings" showSettings={false} />

      <div className="flex items-center p-4 container">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Configure AWS Credentials
          </h2>

          <form action={handleCredentialsForm} className="space-y-4">
            <div>
              <label
                htmlFor="accessKeyId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Access Key ID
              </label>
              <input
                type="text"
                id="accessKeyId"
                name="accessKeyId"
                defaultValue={credentials?.accessKeyId || ""}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-transparent"
                placeholder="Enter your AWS Access Key ID"
                required
              />
            </div>

            <div>
              <label
                htmlFor="secretAccessKey"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Secret Access Key
              </label>
              <input
                type="password"
                id="secretAccessKey"
                name="secretAccessKey"
                defaultValue={credentials?.secretAccessKey || ""}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-transparent"
                placeholder="Enter your AWS Secret Access Key"
                required
              />
            </div>

            <div>
              <label
                htmlFor="region"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Region
              </label>
              <select
                id="region"
                name="region"
                defaultValue={credentials?.region || "us-east-1"}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-transparent"
              >
                <option value="us-east-1">US East (N. Virginia)</option>
                <option value="us-east-2">US East (Ohio)</option>
                <option value="us-west-1">US West (N. California)</option>
                <option value="us-west-2">US West (Oregon)</option>
                <option value="eu-west-1">Europe (Ireland)</option>
                <option value="eu-west-2">Europe (London)</option>
                <option value="eu-central-1">Europe (Frankfurt)</option>
                <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                <option value="ap-southeast-2">Asia Pacific (Sydney)</option>
                <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
              </select>
            </div>

            <Suspense fallback={<SubmitButtonFallback />}>
              <SubmitButton />
            </Suspense>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-md bg-red-50 text-red-800">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 p-3 rounded-md bg-green-50 text-green-800">
              {success}
            </div>
          )}

          {credentials && (
            <div className="mt-6 p-4 bg-gray-50 rounded-md">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Current Settings
              </h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div>
                  <span className="font-medium">Access Key:</span> ***
                  {credentials.accessKeyId.slice(-4)}
                </div>
                <div>
                  <span className="font-medium">Region:</span>{" "}
                  {credentials.region}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SubmitButton() {
  return (
    <Button
      type="submit"
      className="w-full py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors"
    >
      Save Credentials
    </Button>
  );
}

function SubmitButtonFallback() {
  return (
    <Button
      disabled
      className="w-full bg-gray-400 text-white py-2 px-4 rounded-md cursor-not-allowed"
    >
      Loading...
    </Button>
  );
}
