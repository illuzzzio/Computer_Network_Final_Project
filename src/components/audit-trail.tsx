'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import type { AuditEntry } from '@/lib/types';
import { FileText, KeyRound, ArrowRight, Lock, Unlock, Trash2 } from 'lucide-react';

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
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <KeyRound className="h-4 w-4" />
                    <span>Cipher Key Used: <span className="font-mono text-foreground bg-muted px-2 py-1 rounded-md">{log.key}</span></span>
                  </div>

                  <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Before {log.action}</h4>
                      <Textarea
                        readOnly
                        value={log.before}
                        className="h-48 resize-none font-mono text-xs bg-muted/50"
                        aria-label={`Content before ${log.action}`}
                      />
                    </div>
                    
                    <ArrowRight className="h-6 w-6 text-muted-foreground mx-auto my-0 md:my-0" />

                    <div className="space-y-2">
                      <h4 className="font-semibold">After {log.action}</h4>
                      <Textarea
                        readOnly
                        value={log.after}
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
