import { BlobServiceClient,  BlobSASPermissions, SASProtocol, generateBlobSASQueryParameters } from '@azure/storage-blob'
import { DefaultAzureCredential } from '@azure/identity'

export const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME
export const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME

export const blobServiceClient = new BlobServiceClient(
        `https://${accountName}.blob.core.windows.net`,
        new DefaultAzureCredential()
);

export async function createBlobSas(blobName: string) {
    

    if (!accountName || !containerName) {
        throw new Error("Missing AZURE_STORAGE_ACCOUNT_NAME or AZURE_STORAGE_CONTAINER_NAME")
    }

    const TEN_MINUTES = 10 * 60 * 1000
    const NOW = new Date()

    const TEN_MINUTES_BEFORE_NOW = new Date(NOW.valueOf() - TEN_MINUTES)
    const TEN_MINUTES_AFTER_NOW = new Date(NOW.valueOf() + TEN_MINUTES)    

    const userDelegationKey = await blobServiceClient.getUserDelegationKey(
        TEN_MINUTES_BEFORE_NOW,
        TEN_MINUTES_AFTER_NOW
    )

    const blobPermissionsForAnonymousUser = "cw"

    const sasOptions = {
        blobName,
        containerName,
        permissions: BlobSASPermissions.parse(blobPermissionsForAnonymousUser),
        protocol: SASProtocol.Https,
        startsOn: TEN_MINUTES_BEFORE_NOW,
        expiresOn: TEN_MINUTES_AFTER_NOW        
    }

    const sasToken = generateBlobSASQueryParameters(
        sasOptions,
        userDelegationKey,
        accountName
    ).toString();

    const sasUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}?${sasToken}`

    return sasUrl;
}