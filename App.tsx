import React, { useState, useCallback } from 'react';
import { generateRecordingJson } from './services/jsonGenerator';

const CopyIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

export const downloadJson = async (jsonString: string, filename: string) => {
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
            if (err instanceof DOMException && err.name === 'AbortError') {
                console.log('User cancelled the file save dialog.');
                return;
            }
            console.error('Could not save file, falling back to legacy download.', err);
        }
    }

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


const App: React.FC = () => {
    const [password, setPassword] = useState('');
    const [isPasswordCopied, setIsPasswordCopied] = useState(false);
    const [error, setError] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [jsonForBackground, setJsonForBackground] = useState('');

    const handleGenerateAndDownload = useCallback(async (emailToProcess: string) => {
        if (!emailToProcess.trim() || !emailToProcess.includes('@')) {
            setError('Email tidak valid. Silakan salin email yang valid.');
            return;
        }
        
        setIsGenerating(true);
        setError('');
        setPassword('');
        
        try {
            const { recording, filename: generatedFilename, password: generatedPassword } = generateRecordingJson(emailToProcess);
            const jsonData = JSON.stringify(recording, null, 2);
            
            setPassword(generatedPassword);
            setJsonForBackground(jsonData);
            
            await downloadJson(jsonData, generatedFilename);
        } catch (e) {
            console.error(e);
            setError('Terjadi kesalahan. Silakan coba lagi.');
        } finally {
            setIsGenerating(false);
        }
    }, []);

    const handlePasteFromButton = useCallback(async () => {
        if (isGenerating) return;
        try {
            const text = await navigator.clipboard.readText();
            await handleGenerateAndDownload(text);
        } catch (err) {
            console.error('Gagal membaca clipboard: ', err);
            setError('Tidak dapat membaca dari clipboard. Mohon berikan izin.');
        }
    }, [handleGenerateAndDownload, isGenerating]);
    
    const handleCopyPassword = useCallback(() => {
        if (!password) return;
        navigator.clipboard.writeText(password).then(() => {
            setIsPasswordCopied(true);
            setTimeout(() => setIsPasswordCopied(false), 2000);
        });
    }, [password]);

    return (
        <div className="min-h-screen bg-black text-gray-200 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
            {jsonForBackground && (
                <pre 
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full text-green-500/10 font-mono text-[10px] overflow-hidden whitespace-pre-wrap break-all p-4 blur-[2px] select-none animate-[pulse_10s_ease-in-out_infinite]"
                >
                    {jsonForBackground.repeat(10)}
                </pre>
            )}
            <div className="relative z-10 flex flex-col gap-6 w-full max-w-xs text-center">
                <button
                    onClick={handlePasteFromButton}
                    disabled={isGenerating}
                    className="w-full px-6 py-4 bg-green-900/50 text-green-300 border border-green-600 font-semibold rounded-lg hover:bg-green-800/60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-green-500 transition-all transform hover:scale-105 duration-200 disabled:bg-gray-800 disabled:border-gray-700 disabled:text-gray-500 disabled:scale-100 disabled:cursor-not-allowed text-lg shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:shadow-[0_0_25px_rgba(16,185,129,0.6)] backdrop-blur-sm"
                >
                    {isGenerating ? 'Menghasilkan...' : 'Tempel Email & Hasilkan'}
                </button>
                
                {password && (
                     <button
                        onClick={handleCopyPassword}
                        className="relative flex items-center justify-between w-full px-4 py-3 bg-gray-900/60 border border-green-700 rounded-lg cursor-pointer hover:bg-gray-800/70 transition-all duration-200 group backdrop-blur-sm shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
                        aria-label="Salin Sandi"
                    >
                        <code className="text-green-400 font-mono text-lg tracking-wider select-all break-all">{password}</code>
                        <div className="text-gray-400 group-hover:text-white transition-colors">
                            {isPasswordCopied ? <CheckIcon /> : <CopyIcon />}
                        </div>
                        {isPasswordCopied && (
                            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-sm bg-green-600 text-white px-3 py-1 rounded-md shadow-lg transition-opacity duration-300">
                                Disalin!
                            </span>
                        )}
                    </button>
                )}

                {error && <p className="text-red-400 mt-2 bg-black/50 p-2 rounded-md">{error}</p>}
            </div>
        </div>
    );
};

export default App;