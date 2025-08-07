"use server";

import { redirect } from "next/navigation";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { listBuckets, listObjects } from "./s3-service";
import { AWSCredentials, S3Bucket, S3Object, createS3Client } from "./aws";
import { getServerCredentials, setServerCredentials } from "./server-storage";

export async function getBuckets(
  credentials: AWSCredentials
): Promise<{ buckets?: S3Bucket[]; error?: string }> {
  try {
    if (
      !credentials.accessKeyId ||
      !credentials.secretAccessKey ||
      !credentials.region
    ) {
      return { error: "Missing required credentials" };
    }

    const buckets = await listBuckets(credentials);
    return { buckets };
  } catch (error) {
    console.error("Error in getBuckets action:", error);
    return {
      error: error instanceof Error ? error.message : "Failed to list buckets",
    };
  }
}

export async function getObjects(
  credentials: AWSCredentials,
  bucketName: string,
  prefix?: string
): Promise<{ objects?: S3Object[]; error?: string }> {
  try {
    if (
      !credentials.accessKeyId ||
      !credentials.secretAccessKey ||
      !credentials.region
    ) {
      return { error: "Missing required credentials" };
    }

    if (!bucketName) {
      return { error: "Bucket name is required" };
    }

    const objects = await listObjects(credentials, bucketName, prefix);
    return { objects };
  } catch (error) {
    console.error("Error in getObjects action:", error);
    return {
      error: error instanceof Error ? error.message : "Failed to list objects",
    };
  }
}

export async function generateSignedUrl(
  bucketName: string,
  key: string,
  fileName: string,
  expiresIn: number = 3600
): Promise<{ url?: string; error?: string }> {
  try {
    const credentials = await getServerCredentials();
    if (!credentials) {
      return { error: "No credentials found on server" };
    }

    if (!bucketName || !key) {
      return { error: "Bucket name and key are required" };
    }

    const client = createS3Client(credentials);
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
      ResponseContentType: getFileExtension(fileName) === "csv" ? "text/plain" : undefined,
      ResponseContentDisposition: getFileExtension(fileName) === "csv" ? "inline" : undefined,
    });

    const url = await getSignedUrl(client, command, { expiresIn });
    return { url };
  } catch (error) {
    console.error("Error generating signed URL:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to generate signed URL",
    };
  }
}

const getFileExtension = (fileName: string) => {
  return fileName.split(".").pop()?.toLowerCase() || "";
};

export async function saveCredentials(credentials: AWSCredentials) {
  await setServerCredentials(credentials);
  redirect("/");
}

export async function handleCredentialsForm(formData: FormData) {
  const accessKeyId = formData.get("accessKeyId") as string;
  const secretAccessKey = formData.get("secretAccessKey") as string;
  const region = formData.get("region") as string;

  if (!accessKeyId || !secretAccessKey || !region) {
    redirect("/settings?error=All fields are required");
  }

  const credentials: AWSCredentials = {
    accessKeyId,
    secretAccessKey,
    region,
  };

  try {
    await setServerCredentials(credentials);
  } catch (error) {
    console.error("Error saving credentials:", error);
    redirect("/settings?error=Failed to save credentials");
  }

  redirect("/?success=Credentials saved successfully");
}

export async function getServerObjects(
  bucketName: string,
  prefix?: string
): Promise<{ objects?: S3Object[]; error?: string }> {
  const credentials = await getServerCredentials();

  if (!credentials) {
    redirect("/settings");
  }

  return getObjects(credentials, bucketName, prefix);
}

export async function getServerBuckets(): Promise<{
  buckets?: S3Bucket[];
  error?: string;
}> {
  const credentials = await getServerCredentials();

  if (!credentials) {
    redirect("/settings");
  }

  return getBuckets(credentials);
}
