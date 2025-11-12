'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import type { AuditEntry } from '@/lib/types';
import { FileText, KeyRound, ArrowRight, Lock, Unlock, Trash2, Settings, Download } from 'lucide-react';

interface AuditTrailProps {
  auditLog: AuditEntry[];
}

const ActionIcon = ({ action }: { action: AuditEntry['action']}) => {
    switch (action) {
        case 'Encryption':
            return <Lock className="h-5 w-5 text-primary" />;
        case 'Decryption':
            return <Unlock className="h-5 w-5 text-accent-foreground" />;
        case 'Deletion':
            return <Trash2 className="h-5 w-5 text-destructive" />;
        default:
            return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
}

function downloadFile(content: string, fileName: string) {
    const isDataUrl = content.startsWith('data:') && content.includes(',');
    let blob;

    if (isDataUrl) {
        // The content is a data URL. We need to convert it to a blob.
        // This handles both the original file and the ciphered file.
        const parts = content.split(',');
        const contentType = parts[0].split(':')[1].split(';')[0];
        try {
            const byteCharacters = atob(parts[1]);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            blob = new Blob([byteArray], { type: contentType });
        } catch (e) {
            console.error("Failed to decode base64 string:", e);
            // Fallback for corrupted data, treat as plain text
            blob = new Blob([content], { type: 'text/plain' });
        }
    } else {
        // The content is likely plain text (e.g., for 'Deletion' log 'after' state).
        blob = new Blob([content], { type: 'text/plain' });
    }
  
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

export function AuditTrail({ auditLog }: AuditTrailProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Audit Trail</CardTitle>
        <CardDescription>
          Detailed proofs of all simulated encryption, decryption, and deletion events.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {auditLog.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
            <FileText className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No audit trail entries yet.</p>
            <p className="text-sm text-muted-foreground">Upload a file to begin.</p>
          </div>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {auditLog.map((log) => (
              <AccordionItem value={log.id} key={log.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-4 text-sm w-full">
                    <ActionIcon action={log.action} />
                    <span className="font-semibold truncate flex-1 text-left">{log.fileName}</span>
                    <span className="text-muted-foreground hidden md:inline">{log.action}</span>
                    <span className="text-muted-foreground ml-auto hidden sm:inline">
                      {format(log.timestamp, 'PPpp')}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <KeyRound className="h-4 w-4" />
                            <span>Cipher Key Used: <span className="font-mono text-foreground bg-muted px-2 py-1 rounded-md">{log.key}</span></span>
                        </div>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Settings className="h-4 w-4 mr-2" />
                                    Admin Actions
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                <DialogTitle>Download Audit Files</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        Download the file content from before or after the "{log.action}" operation.
                                    </p>
                                    <Button onClick={() => downloadFile(log.before, `before_${log.fileName}`)}>
                                        <Download className="h-4 w-4 mr-2"/>
                                        Download "Before" State
                                    </Button>
                                    <Button variant="secondary" onClick={() => downloadFile(log.after, `after_${log.fileName}`)}>
                                        <Download className="h-4 w-4 mr-2"/>
                                        Download "After" State
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                  <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Before {log.action}</h4>
                      <Textarea
                        readOnly
                        value={log.before.substring(0, 200) + (log.before.length > 200 ? '...' : '')}
                        className="h-48 resize-none font-mono text-xs bg-muted/50"
                        aria-label={`Content before ${log.action}`}
                      />
                    </div>
                    
                    <ArrowRight className="h-6 w-6 text-muted-foreground mx-auto my-0 md:my-0" />

                    <div className="space-y-2">
                      <h4 className="font-semibold">After {log.action}</h4>
                      <Textarea
                        readOnly
                        value={log.after.substring(0, 200) + (log.after.length > 200 ? '...' : '')}
                        className="h-48 resize-none font-mono text-xs bg-muted/50"
                        aria-label={`Content after ${log.action}`}
                      />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
