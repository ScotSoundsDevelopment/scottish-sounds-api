import { BlobServiceClient,  BlobSASPermissions } from "@azure/storage-blob";

const blobService = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!);

const container = blobService.getContainerClient("media");

