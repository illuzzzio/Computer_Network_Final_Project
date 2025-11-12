'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload } from '@/components/file-upload';
import { TransferHistory } from '@/components/transfer-history';
import { AuditTrail } from '@/components/audit-trail';
import { Logo } from '@/components/logo';
import type { FileTransfer, AuditEntry } from '@/lib/types';
import { encrypt, decrypt } from '@/lib/cipher';
import { useToast } from '@/hooks/use-toast';

// In a real app, this would be a secret key management system
const ENCRYPTION_KEY = 5;

export default function Home() {
  const [files, setFiles] = useState<FileTransfer[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleUpload = async (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalContent = e.target?.result as string;

      // Simulate encryption delay
      setTimeout(() => {
        const encryptedContent = encrypt(originalContent, ENCRYPTION_KEY);
        const now = new Date();
        const newFile: FileTransfer = {
          id: uuidv4(),
          name: file.name,
          size: file.size,
          type: file.type,
          encryptedContent: encryptedContent,
          key: ENCRYPTION_KEY,
          uploadTimestamp: now,
          lastAction: 'Uploaded',
          lastActionTimestamp: now,
        };
        const newAuditEntry: AuditEntry = {
          id: uuidv4(),
          fileName: file.name,
          fileType: file.type,
          timestamp: now,
          action: 'Encryption',
          key: ENCRYPTION_KEY,
          before: originalContent,
          after: encryptedContent,
        };

        setFiles((prevFiles) => [newFile, ...prevFiles]);
        setAuditLog((prevLogs) => [newAuditEntry, ...prevLogs]);
        setIsProcessing(false);
        toast({
            title: "File Encrypted",
            description: `${file.name} has been securely processed.`,
        });
      }, 1500); // 1.5 second delay for effect
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = (fileId: string) => {
    const fileToDownload = files.find((f) => f.id === fileId);
    if (!fileToDownload) return;

    const decryptedContent = decrypt(fileToDownload.encryptedContent, fileToDownload.key);
    
    const now = new Date();
    const newAuditEntry: AuditEntry = {
      id: uuidv4(),
      fileName: fileToDownload.name,
      fileType: fileToDownload.type,
      timestamp: now,
      action: 'Decryption',
      key: fileToDownload.key,
      before: fileToDownload.encryptedContent,
      after: decryptedContent,
    };
    setAuditLog((prevLogs) => [newAuditEntry, ...prevLogs]);

    setFiles((prevFiles) =>
      prevFiles.map((f) =>
        f.id === fileId
          ? { ...f, lastAction: 'Downloaded', lastActionTimestamp: now }
          : f
      )
    );

    // Convert data URL back to blob for downloading
    fetch(decryptedContent)
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileToDownload.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
  };

  const handleRemove = (fileId: string) => {
    const fileToRemove = files.find((f) => f.id === fileId);
    if (!fileToRemove) return;
    
    const now = new Date();
    const newAuditEntry: AuditEntry = {
        id: uuidv4(),
        fileName: fileToRemove.name,
        fileType: fileToRemove.type,
        timestamp: now,
        action: 'Deletion',
        key: fileToRemove.key,
        before: fileToRemove.encryptedContent,
        after: `File removed from history at ${now.toLocaleTimeString()}`,
    };

    setAuditLog((prevLogs) => [newAuditEntry, ...prevLogs]);
    setFiles((prevFiles) => prevFiles.filter((f) => f.id !== fileId));

    toast({
        variant: "destructive",
        title: "File Removed",
        description: `${fileToRemove.name} has been removed.`,
    });
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Logo />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Encrypted Gateway
          </h1>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Tabs defaultValue="dashboard">
          <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="admin-audit">Admin Audit Trail</TabsTrigger>
          </TabsList>
          <TabsContent value="dashboard">
            <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
              <div className="flex flex-col gap-4">
                <FileUpload onUpload={handleUpload} isProcessing={isProcessing} />
                <TransferHistory files={files} onDownload={handleDownload} onRemove={handleRemove} />
              </div>
              <div className="hidden lg:block">
                 <Card className="h-full">
                  <CardHeader>
                    <CardTitle>Welcome to Encrypted Gateway</CardTitle>
                    <CardDescription>Your secure file transfer solution.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      This application demonstrates a simulated end-to-end encrypted file transfer process. 
                      <br/><br/>
                      1. **Upload any file:** Choose any file type (PDF, image, document, etc.). The application will perform a client-side "encryption" by converting the file to Base64 and applying a cipher.
                      <br/><br/>
                      2. **View transfer history:** See a log of your uploaded files, their status, and when they were last accessed.
                      <br/><br/>
                      3. **Download securely:** Click the download icon to "decrypt" the file on your machine before saving it.
                      <br/><br/>
                      4. **Check the Admin Audit Trail:** Switch to the admin tab to see a detailed proof of the encryption and decryption steps, with options to download both encrypted and decrypted versions for analysis.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="admin-audit">
            <AuditTrail auditLog={auditLog} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
