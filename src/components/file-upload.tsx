'use client';

import { useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface FileUploadProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
}

export function FileUpload({ onUpload, isProcessing }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      // Basic check for text-based files
      if (file.type && !file.type.startsWith('text/')) {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a text-based file (e.g., .txt, .csv, .md).",
        });
        return;
      }
      setFileName(file.name);
      onUpload(file);
    }
  }, [onUpload, toast]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files);
    }
  }, [handleFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Animate progress bar when processing
  useState(() => {
    if (isProcessing) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(interval);
            return prev;
          }
          return prev + 5;
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
        setProgress(100);
        setTimeout(() => setFileName(''), 500);
    }
  }, [isProcessing]);


  return (
    <Card onDragEnter={handleDrag}>
      <CardHeader>
        <CardTitle>Upload File</CardTitle>
        <CardDescription>Drag and drop or click to upload a file for "encryption".</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <label
            htmlFor="dropzone-file"
            className={`relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50 transition-colors ${dragActive ? "border-primary" : "border-border"}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadCloud className={`w-10 h-10 mb-3 ${dragActive ? "text-primary" : "text-muted-foreground"}`} />
              <p className="mb-2 text-sm text-muted-foreground">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">Any text-based file (TXT, CSV, MD, etc.)</p>
            </div>
            <input ref={fileInputRef} id="dropzone-file" type="file" className="hidden" onChange={handleChange} accept="text/*,.md,.csv" />
          </label>

          {isProcessing && fileName && (
             <div className="space-y-2 pt-2">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate pr-4">{fileName}</span>
                    <span className="font-medium">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="w-full" />
                <p className="text-xs text-center text-primary animate-pulse">Simulating client-side encryption...</p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
