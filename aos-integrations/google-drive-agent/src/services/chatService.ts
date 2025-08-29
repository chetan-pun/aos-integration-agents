
import { GoogleService } from './googleService';
import { OpenAIService } from './openaiService';
import { ChatRequest, ChatResponse, GoogleDriveFile } from '../types';

export class ChatService {
    private googleService: GoogleService;
    private openaiService: OpenAIService;

    constructor() {
        this.googleService = new GoogleService();
        this.openaiService = new OpenAIService();
    }

    async processChat(request: ChatRequest): Promise<ChatResponse> {
        try {
            // Validate input
            if (!request.refresh_token || !request.prompt) {
                return {
                    success: false,
                    message: 'Missing required fields: refresh_token and prompt',
                    action_taken: 'no_action',
                    error: 'Invalid request'
                };
            }

            // Set up Google Drive authentication
            await this.googleService.setCredentials(request.refresh_token);

            // Get available files from user's Drive
            const availableFiles = await this.googleService.listFiles();

            // Analyze the user prompt with OpenAI
            const analysis = await this.openaiService.analyzePrompt(
                request.prompt,
                availableFiles,
                request.file_id
            );

            // Execute the determined action
            switch (analysis.action) {
                case 'read_file':
                    return await this.handleReadFile(analysis, request);

                case 'create_file':
                    return await this.handleCreateFile(analysis, request);

                case 'no_action':
                default:
                    return {
                        success: true,
                        message: `I understand your request, but I'm not sure how to help with that. ${analysis.reasoning}`,
                        action_taken: 'no_action'
                    };
            }

        } catch (error) {
            console.error('Chat processing error:', error);
            return {
                success: false,
                message: 'An error occurred while processing your request',
                action_taken: 'no_action',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    private async handleReadFile(analysis: any, request: ChatRequest): Promise<ChatResponse> {
        try {
            // Use provided file_id or the one suggested by AI
            const fileId = request.file_id || analysis.target_file_id;
            
            if (!fileId) {
                return {
                    success: false,
                    message: 'No file specified or found to read',
                    action_taken: 'no_action',
                    error: 'Missing file ID'
                };
            }

            const file = await this.googleService.readFile(fileId);

            return {
                success: true,
                message: `Successfully read file: ${file.name}`,
                action_taken: 'read_file',
                data: {
                    file_id: file.id,
                    file_name: file.name,
                    content: file.content,
                    mime_type: file.mimeType
                }
            };

        } catch (error) {
            return {
                success: false,
                message: 'Failed to read the file',
                action_taken: 'read_file',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    private async handleCreateFile(analysis: any, request: ChatRequest): Promise<ChatResponse> {
        try {
            const fileName = analysis.file_name || 'untitled.txt';
            let content = analysis.file_content;

            // If no content was generated, use OpenAI to generate it
            if (!content) {
                const fileExtension = fileName.split('.').pop() || 'txt';
                content = await this.openaiService.generateFileContent(request.prompt, fileExtension);
            }

            // Determine MIME type based on file extension
            const mimeType = this.getMimeType(fileName);

            const file = await this.googleService.createFile(fileName, content, mimeType);

            return {
                success: true,
                message: `Successfully created file: ${file.name}`,
                action_taken: 'create_file',
                data: {
                    file_id: file.id,
                    file_name: file.name,
                    content: file.content,
                    mime_type: file.mimeType
                }
            };

        } catch (error) {
            return {
                success: false,
                message: 'Failed to create the file',
                action_taken: 'create_file',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    private getMimeType(fileName: string): string {
        const extension = fileName.split('.').pop()?.toLowerCase();
        
        const mimeTypes: { [key: string]: string } = {
            'txt': 'text/plain',
            'json': 'application/json',
            'md': 'text/markdown',
            'html': 'text/html',
            'csv': 'text/csv',
            'js': 'text/javascript',
            'ts': 'text/typescript',
            'py': 'text/x-python',
            'xml': 'application/xml'
        };

        return mimeTypes[extension || 'txt'] || 'text/plain';
    }
}