import { google } from 'googleapis';
import { config } from '../config';
import { GoogleDriveFile, GoogleAuthCredentials } from '../types';

export class GoogleService {
    private oauth2Client: any;

    constructor() {
        this.oauth2Client = new google.auth.OAuth2(
            config.GOOGLE_CLIENT_ID,
            config.GOOGLE_CLIENT_SECRET,
            'urn:ietf:wg:oauth:2.0:oob'
        );
    }

    async setCredentials(refreshToken: string): Promise<void> {
        this.oauth2Client.setCredentials({
            refresh_token: refreshToken
        });

        try {
            const { credentials } = await this.oauth2Client.refreshAccessToken();
            this.oauth2Client.setCredentials(credentials);
        } catch (error) {
            throw new Error(`Failed to refresh access token: ${error}`);
        }
    }

    async listFiles(query?: string): Promise<GoogleDriveFile[]> {
        const drive = google.drive({ version: 'v3', auth: this.oauth2Client });

        try {
            const response = await drive.files.list({
                q: query || "trashed = false",
                fields: 'files(id, name, mimeType, size, createdTime, modifiedTime)',
                pageSize: 100
            });

            return response.data.files?.map(file => ({
                id: file.id!,
                name: file.name!,
                mimeType: file.mimeType!,
                size: file.size || undefined,
                createdTime: file.createdTime || undefined,
                modifiedTime: file.modifiedTime || undefined
            })) || [];
        } catch (error) {
            throw new Error(`Failed to list files: ${error}`);
        }
    }

    async readFile(fileId: string): Promise<GoogleDriveFile> {
        const drive = google.drive({ version: 'v3', auth: this.oauth2Client });

        try {
            // Get file metadata
            const metadataResponse = await drive.files.get({
                fileId,
                fields: 'id, name, mimeType, size, createdTime, modifiedTime'
            });

            const file = metadataResponse.data;
            let content = '';

            // Read file content based on MIME type
            if (file.mimeType?.includes('text/') || 
                file.mimeType?.includes('application/json') ||
                file.mimeType === 'application/vnd.google-apps.document') {
                
                let exportMimeType = 'text/plain';
                if (file.mimeType === 'application/vnd.google-apps.document') {
                    exportMimeType = 'text/plain';
                }

                const contentResponse = file.mimeType === 'application/vnd.google-apps.document' 
                    ? await drive.files.export({ fileId, mimeType: exportMimeType })
                    : await drive.files.get({ fileId, alt: 'media' });

                content = contentResponse.data as string;
            } else {
                throw new Error(`Unsupported file type: ${file.mimeType}`);
            }

            return {
                id: file.id!,
                name: file.name!,
                mimeType: file.mimeType!,
                size: file.size || undefined,
                createdTime: file.createdTime || undefined,
                modifiedTime: file.modifiedTime || undefined,
                content
            };
        } catch (error) {
            throw new Error(`Failed to read file: ${error}`);
        }
    }

    async createFile(name: string, content: string, mimeType: string = 'text/plain'): Promise<GoogleDriveFile> {
        const drive = google.drive({ version: 'v3', auth: this.oauth2Client });

        try {
            const response = await drive.files.create({
                requestBody: {
                    name,
                    mimeType
                },
                media: {
                    mimeType,
                    body: content
                },
                fields: 'id, name, mimeType, size, createdTime, modifiedTime'
            });

            const file = response.data;
            return {
                id: file.id!,
                name: file.name!,
                mimeType: file.mimeType!,
                size: file.size || undefined,
                createdTime: file.createdTime || undefined,
                modifiedTime: file.modifiedTime || undefined,
                content
            };
        } catch (error) {
            throw new Error(`Failed to create file: ${error}`);
        }
    }

    async searchFiles(searchQuery: string): Promise<GoogleDriveFile[]> {
        return this.listFiles(`name contains '${searchQuery}' and trashed = false`);
    }
}
