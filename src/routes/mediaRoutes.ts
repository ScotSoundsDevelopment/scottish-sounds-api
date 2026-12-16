import { Router } from "express";
import { createCosmosItemAndSendSasUrl, confirmBlobUploadAndUpdateCosmosItem } from "../controllers/mediaController.js"

const router = Router();

router.post('/upload', createCosmosItemAndSendSasUrl)
router.post('/upload/:id/confirm', confirmBlobUploadAndUpdateCosmosItem)

export default router;