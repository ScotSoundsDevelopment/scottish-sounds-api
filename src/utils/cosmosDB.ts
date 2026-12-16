import { CosmosClient } from "@azure/cosmos";

export const client = new CosmosClient({
    endpoint: process.env.COSMOS_ENDPOINT!,
    key: process.env.COSMOS_KEY!,
})

export const exercises = client.database("scot-sounds").container("Exercises");

export interface Exercise {
    id: string;
    title: string;
    description: string;
    difficultyLevel?: number;
    transcriptionSolution?: string[];
    audioBlobName?: string;
    videoBlobName: string;
    status: "uploading" | "submitted" | "ready";
    createdAt: string;    
}