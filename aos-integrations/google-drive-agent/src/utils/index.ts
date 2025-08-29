export const validateRefreshToken = (token: string): boolean => {
    return !!(token && token.trim().length > 0);
};

export const sanitizeFileName = (fileName: string): string => {
    // Remove or replace invalid characters for file names
    return fileName
        .replace(/[<>:"/\\|?*]/g, '_')
        .replace(/\s+/g, '_')
        .toLowerCase();
};

export const formatFileSize = (bytes: string | undefined): string => {
    if (!bytes) return 'Unknown size';
    
    const size = parseInt(bytes);
    const units = ['B', 'KB', 'MB', 'GB'];
    let unitIndex = 0;
    let fileSize = size;

    while (fileSize >= 1024 && unitIndex < units.length - 1) {
        fileSize /= 1024;
        unitIndex++;
    }

    return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
};

export const isTextFile = (mimeType: string): boolean => {
    const textMimeTypes = [
        'text/',
        'application/json',
        'application/javascript',
        'application/xml',
        'application/vnd.google-apps.document',
        'application/vnd.google-apps.spreadsheet'
    ];

    return textMimeTypes.some(type => mimeType.includes(type));
};
