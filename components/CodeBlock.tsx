
import React, { useState, useCallback } from 'react';

const CopyIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

export const downloadJson = async (jsonString: string, filename: string) => {
    // Use the File System Access API if available for a better user experience.
    if ('showSaveFilePicker' in window) {
        try {
            const handle = await (window as any).showSaveFilePicker({
                suggestedName: filename,
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(jsonString);
            await writable.close();
            return;
        } catch (err) {
            // AbortError is thrown when the user dismisses the save dialog.
            if (err instanceof DOMException && err.name === 'AbortError') {
                console.log('User cancelled the file save dialog.');
                return;
            }
            console.error('Could not save file, falling back to legacy download.', err);
        }
    }

    // Fallback for browsers that do not support the File System Access API.
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

interface CodeBlockProps {
    jsonString: string;
    filename: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ jsonString, filename }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(jsonString).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }, [jsonString]);
    
    const handleDownload = useCallback(() => {
        if (!jsonString || !filename) return;
        downloadJson(jsonString, filename);
    }, [jsonString, filename]);

    return (
        <div className="relative bg-gray-900/70 rounded-lg w-full max-w-3xl mx-auto border border-gray-700">
            <div className="absolute top-3 right-3 flex space-x-2">
                 <button 
                    onClick={handleDownload} 
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition duration-200"
                    aria-label="Download JSON"
                >
                    <DownloadIcon />
                </button>
                <button 
                    onClick={handleCopy} 
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition duration-200"
                    aria-label="Copy JSON to clipboard"
                >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
            </div>
            <pre className="p-4 pt-12 text-sm text-gray-300 overflow-x-auto whitespace-pre-wrap break-all">
                <code>
                    {jsonString}
                </code>
            </pre>
        </div>
    );
};
