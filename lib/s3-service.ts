import { ListBucketsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { createS3Client, AWSCredentials, S3Bucket, S3Object } from './aws';

export async function listBuckets(credentials: AWSCredentials): Promise<S3Bucket[]> {
  const client = createS3Client(credentials);
  
  try {
    const command = new ListBucketsCommand({});
    const response = await client.send(command);
    
    return response.Buckets?.map(bucket => ({
      name: bucket.Name || '',
      creationDate: bucket.CreationDate,
    })) || [];
  } catch (error) {
    console.error('Error listing buckets:', error);
    throw new Error('Failed to list buckets. Please check your credentials.');
  }
}

export async function listObjects(
  credentials: AWSCredentials,
  bucketName: string,
  prefix?: string
): Promise<S3Object[]> {
  const client = createS3Client(credentials);
  
  try {
    const command = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: prefix,
      Delimiter: '/', // This groups common prefixes (directories)
    });
    
    const response = await client.send(command);
    
    const objects: S3Object[] = [];
    
    // Add directories (common prefixes)
    if (response.CommonPrefixes) {
      for (const commonPrefix of response.CommonPrefixes) {
        if (commonPrefix.Prefix) {
          objects.push({
            key: commonPrefix.Prefix,
            lastModified: undefined,
            size: undefined,
            storageClass: undefined,
          });
        }
      }
    }
    
    // Add files (contents)
    if (response.Contents) {
      for (const object of response.Contents) {
        // Skip the prefix itself if it's a directory marker
        if (object.Key && object.Key !== prefix) {
          objects.push({
            key: object.Key,
            lastModified: object.LastModified,
            size: object.Size,
            storageClass: object.StorageClass,
          });
        }
      }
    }
    
    return objects;
  } catch (error) {
    console.error('Error listing objects:', error);
    throw new Error(`Failed to list objects in bucket ${bucketName}`);
  }
}