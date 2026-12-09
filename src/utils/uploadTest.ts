import { BlobServiceClient,  BlobSASPermissions, ContainerClient, BlockBlobClient } from "@azure/storage-blob";

const blobService = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!);

const container = blobService.getContainerClient("media");
const filePath = "src/data/IMG_7843.mp4"
async function  uploadBlobFromLocalPath(
    containerClient: ContainerClient,
    blobName: string, 
    localFilePath: string,
): Promise<void> {
    const blockBlobClient: BlockBlobClient = containerClient.getBlockBlobClient(blobName);
    
    await blockBlobClient.uploadFile(localFilePath, {
        blobHTTPHeaders: { blobContentType: "video/mp4" },
    })
}

uploadBlobFromLocalPath(container, "media", filePath)
  .then(()=> console.log("Test file Uploaded"))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })