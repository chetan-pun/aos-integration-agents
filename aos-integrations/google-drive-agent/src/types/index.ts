import { z } from "zod";

export const chatRequestSchema = z.object({
    refresh_token: z.string(),
    prompt: z.string(),
    file_id: z.string().optional(),
})

export type ChatRequest = z.infer<typeof chatRequestSchema>

export interface ChatRequest {
    refresh_token: string;
    prompt: string;
    file_id?: string;
}

export interface ChatResponse {
    success: boolean;
    message: string;
    action_taken: 'read_file' | 'create_file' | 'no_action';
    data?: {
        file_id?: string;
        file_name?: string;
        content?: string;
        mime_type?: string;
    };
    error?: string;
}

export interface GoogleDriveFile {
    id: string;
    name: string;
    mimeType: string;
    size?: string;
    createdTime?: string;
    modifiedTime?: string;
    content?: string;
}

export interface OpenAIAnalysis {
    action: 'read_file' | 'create_file' | 'no_action';
    target_file_id?: string;
    file_name?: string;
    file_content?: string;
    reasoning: string;
}

export interface GoogleAuthCredentials {
    access_token: string;
    refresh_token: string;
    scope: string;
    token_type: string;
    expiry_date: number;
}
