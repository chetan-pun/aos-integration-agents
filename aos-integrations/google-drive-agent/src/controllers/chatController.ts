import { Request, Response } from 'express';
import { ChatService } from '../services/chatService';
import { ChatRequest, ChatResponse } from '../types';



export const chatController = async(req: Request,res:Response)=>{
    try{
        const {refresh_token,prompt,file_id}: ChatRequest = req.body

        if(!refresh_token || !prompt){
            res.status(400).json({
                message: 'Missing required fields: refresh_token and prompt',
            })
        }
        const chatService = new ChatService()
        const response = await chatService.processChat({
            refresh_token,
            prompt,
            file_id
        })
        res.status(200).json(response)
    }
    catch(e){
        res.status(500).json({
            message: 'Internal server error',
            error: e instanceof Error ? e.message : 'Unknown error'
        })
    }
}
