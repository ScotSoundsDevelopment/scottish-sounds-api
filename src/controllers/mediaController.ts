import type { Request, Response } from "express";
import {createBlobSas, blobServiceClient, containerName} from "../utils/createBlobSas.js";
import { exercises } from "../utils/cosmosDB.js"
import { randomUUID } from "node:crypto"

const MAX_VIDEO_SIZE = 10 * 1024 * 1024 //10MB as the videos should be one word and short

async function createCosmosItemAndSendSasUrl(req: Request, res: Response) {
    const body = req.body;

    if(!body) return res.status(400).json({error: "The form is empty"})
    if(typeof body.word !== 'string' || !body.word.trim()) {
        return res.status(400).json({error: "The word submitted must be specified."})
    }
    if(typeof body.email !== 'string' || !body.email.trim()) {
        return res.status(400).json({error: "An email must be submitted to be able to process future deletion requests."})
    }

    const uuid = randomUUID();
    const blobName = `${uuid}.mp4`;

    const cosmosItem = {
        id: uuid,
        title: body.word.trim(),
        contributorEmail: body.email.trim(),
        blobName: blobName,
        status: "uploading"
    };

    try {
        await exercises.items.create(cosmosItem)
        const sasUrl = await createBlobSas(blobName);
        return res.status(201).json({uploadUrl: sasUrl, itemId: cosmosItem.id})
    } catch (err) {
        console.error(err)
        return res.status(500).json({error: "Something went wrong with the upload, please try again later"})
    }    
}

async function confirmBlobUploadAndUpdateCosmosItem(req: Request, res: Response) {
    const id = req.params.id;
    if(typeof id !== "string" || !id.trim())
        return res.status(400).json({error: "Unable to check database, item id missing"})
    try {
        const {resource: doc} = await exercises.item(id, id).read()

        if(!doc) return res.status(404).json({error: "Item not found"})
        if (doc.status !== "uploading")
            return res.status(400).json({error: "The resource you are trying to update cannot be changed"})
        
        if(typeof containerName !== "string") 
            return res.status(500).json({error: "Container name error"})
        
        const blobClient = blobServiceClient.getContainerClient(containerName).getBlobClient(doc.blobName);
        const blobExists = await blobClient.exists()

        if(!blobExists)
            return res.status(404).json({error: "Blob not found"})
        
        const blobProperties = await blobClient.getProperties();
        
        if (typeof blobProperties.contentLength !== "number") 
            return res.status(409).json({error: "Malformed blob"})

        if(blobProperties.contentLength === 0 || blobProperties.contentLength > MAX_VIDEO_SIZE) {
            await blobClient.delete();
            await exercises.item(id, id).delete();
            return res.status(413).json({error: "File is empty or larger than 10MB"})
        }    
        
        await exercises.item(id, id).replace({
            ...doc,
            status: "submitted"
        })
        return res.status(200).json({status: "submitted"})
    } catch (err) {
        console.error(err)
        return res.status(500).json({error: "Something went wrong with updating the item, please try again later"}) 
    }
}

export {createCosmosItemAndSendSasUrl, confirmBlobUploadAndUpdateCosmosItem}