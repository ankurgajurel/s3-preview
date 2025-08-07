import { redirect } from "next/navigation";
import { getServerObjects } from "@/lib/actions";
import { getServerCredentials } from "@/lib/server-storage";
import FilePreview from "@/app/browse/[...path]/_components/file-preview";
import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import {
  S3ObjectsTable,
  type S3ObjectRow,
} from "@/app/browse/[...path]/_components/s3-objects-table";
import { isDirectory, getDisplayName } from "@/lib/file-utils";

interface Props {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<{ action?: string; file?: string }>;
}

export default async function BrowsePage({ params, searchParams }: Props) {
  const { path } = await params;
  const { action, file } = await searchParams;

  const credentials = await getServerCredentials();
  if (!credentials) {
    redirect("/settings");
  }

  const pathArray = Array.isArray(path) ? path : [path].filter(Boolean);
  const bucketName = pathArray[0];
  const currentPath = pathArray.slice(1).join("/");
  const prefix = currentPath ? `${currentPath}/` : "";

  if (!bucketName) {
    redirect("/");
  }

  if (action === "download" && file) {
    const fileKey = currentPath ? `${currentPath}/${file}` : file;

    redirect(`/download/${bucketName}/${fileKey}`);
  }

  const result = await getServerObjects(bucketName, prefix);

  if (result.error) {
    const breadcrumbs = [
      { name: "Home", path: "/" },
      { name: bucketName, path: `/browse/${bucketName}` },
      ...pathArray.slice(1).map((segment, index) => ({
        name: segment,
        path: `/browse/${pathArray.slice(0, index + 2).join("/")}`,
      })),
    ];

    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar breadcrumbs={breadcrumbs} />
        <div className="flex">
          <Sidebar activeBucket={bucketName} />
          <div className="flex-1 p-6">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {result.error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const objects = result.objects || [];

  const tableData: S3ObjectRow[] = objects.map((object) => {
    const displayName = getDisplayName(object.key, prefix);
    const isDirObject = isDirectory(object.key);
    const targetPath = isDirObject
      ? `/browse/${bucketName}${
          currentPath ? `/${currentPath}` : ""
        }/${displayName}`
      : `#`;

    return {
      key: object.key,
      size: object.size,
      lastModified: object.lastModified,
      storageClass: object.storageClass,
      displayName,
      isDirectory: isDirObject,
      targetPath,
      pathArray: [`browse`, bucketName, ...pathArray.slice(1)],
    };
  });

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: bucketName, path: `/browse/${bucketName}` },
    ...pathArray.slice(1).map((segment, index) => ({
      name: segment,
      path: `/browse/${pathArray.slice(0, index + 2).join("/")}`,
    })),
  ];

  if (action === "preview" && file) {
    const fileKey = currentPath ? `${currentPath}/${file}` : file;
    const backPath = `/browse/${pathArray.join("/")}`;
    const downloadPath = `/browse/${pathArray.join(
      "/"
    )}?action=download&file=${file}`;

    breadcrumbs.push({ name: file, path: "#" });

    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar breadcrumbs={breadcrumbs} />
        <div className="flex">
          <Sidebar activeBucket={bucketName} />
          <div className="flex-1 p-6">
            <FilePreview
              bucketName={bucketName}
              fileKey={fileKey}
              fileName={file}
              backPath={backPath}
              downloadPath={downloadPath}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar breadcrumbs={breadcrumbs} />
      <div className="flex">
        <Sidebar activeBucket={bucketName} />
        <div className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {currentPath || bucketName}
            </h1>
            <p className="text-gray-600">
              {objects.length} item{objects.length !== 1 ? "s" : ""}
            </p>
          </div>

          <S3ObjectsTable
            objects={tableData}
            bucketName={bucketName}
            currentPath={currentPath}
          />
        </div>
      </div>
    </div>
  );
}
