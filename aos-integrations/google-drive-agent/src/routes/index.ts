import express from 'express';
import { chatController } from '../controllers/chatController';
import { chatRequestSchema } from 'types';
import { validateZod } from 'validators';

const router = express.Router();

// Chat endpoint for agentic Google Drive operations
router.post('/chat',validateZod(chatRequestSchema),chatController);

export default router;
