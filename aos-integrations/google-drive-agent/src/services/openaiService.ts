import OpenAI from 'openai';
import { config } from '../config';
import { OpenAIAnalysis, GoogleDriveFile } from '../types';

export class OpenAIService {
    private openai: OpenAI;

    constructor() {
        this.openai = new OpenAI({
            apiKey: config.OPENAI_API_KEY
        });
    }

    async analyzePrompt(
        prompt: string, 
        availableFiles: GoogleDriveFile[], 
        providedFileId?: string
    ): Promise<OpenAIAnalysis> {
        const systemPrompt = `You are an intelligent Google Drive agent. Your job is to analyze user prompts and determine what action to take.

Available actions:
1. "read_file" - Read an existing file from Google Drive
2. "create_file" - Create a new file in Google Drive  
3. "no_action" - When the request is unclear or not related to file operations

Rules:
- If user wants to read, view, open, or get content from a file, use "read_file"
- If user wants to create, write, make, or generate a new file, use "create_file"
- If a file_id is provided, prioritize using that file for read operations
- For read operations, try to match file names from the available files list
- For create operations, suggest an appropriate filename and generate the content
- Be intelligent about file types (e.g., .txt for text, .json for JSON data, .md for markdown)

Available files in user's Drive:
${availableFiles.map(f => `- ${f.name} (ID: ${f.id}, Type: ${f.mimeType})`).join('\n')}

Respond ONLY with a JSON object in this exact format:
{
  "action": "read_file" | "create_file" | "no_action",
  "target_file_id": "file_id_if_reading_existing_file",
  "file_name": "suggested_filename_if_creating",
  "file_content": "generated_content_if_creating",
  "reasoning": "brief_explanation_of_decision"
}`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { 
                        role: 'user', 
                        content: `User prompt: "${prompt}"${providedFileId ? `\nProvided file ID: ${providedFileId}` : ''}`
                    }
                ],
                temperature: 0.3,
                max_tokens: 1000
            });

            const content = response.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No response from OpenAI');
            }

            // Parse the JSON response
            const analysis: OpenAIAnalysis = JSON.parse(content);
            
            // Validate the response
            if (!['read_file', 'create_file', 'no_action'].includes(analysis.action)) {
                throw new Error('Invalid action in OpenAI response');
            }

            return analysis;
        } catch (error) {
            console.error('OpenAI analysis error:', error);
            // Fallback analysis
            return {
                action: 'no_action',
                reasoning: `Failed to analyze prompt: ${error}`
            };
        }
    }

    async generateFileContent(prompt: string, fileType: string): Promise<string> {
        const systemPrompt = `You are a helpful assistant that generates file content based on user requests.
        
File type: ${fileType}
Generate appropriate content based on the user's request. Keep it relevant and well-formatted.
For text files, provide plain text. For JSON files, provide valid JSON. For markdown files, use proper markdown syntax.`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 2000
            });

            return response.choices[0]?.message?.content || 'Generated content based on your request.';
        } catch (error) {
            console.error('Content generation error:', error);
            return 'Failed to generate content. Please try again.';
        }
    }
}
