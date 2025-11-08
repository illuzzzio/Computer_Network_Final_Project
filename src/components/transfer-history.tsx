'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { FileTransfer } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TransferHistoryProps {
  files: FileTransfer[];
  onDownload: (fileId: string) => void;
  onRemove: (fileId: string) => void;
}

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


export function TransferHistory({ files, onDownload, onRemove }: TransferHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Available Files</CardTitle>
        <CardDescription>Your uploaded files are ready for secure download.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>File</TableHead>
                <TableHead className="hidden md:table-cell">Size</TableHead>
                <TableHead className="hidden sm:table-cell">Last Action</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {files.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                            No files uploaded yet.
                        </TableCell>
                    </TableRow>
                ) : (
                    files.map((file) => (
                    <TableRow key={file.id}>
                        <TableCell>
                        <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-muted-foreground" />
                            <div className="font-medium truncate">{file.name}</div>
                        </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{formatBytes(file.size)}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex flex-col">
                            <Badge variant={file.lastAction === 'Uploaded' ? 'secondary' : 'default'} className="w-fit">
                                {file.lastAction}
                            </Badge>
                            <span className="text-xs text-muted-foreground mt-1">
                                {formatDistanceToNow(file.lastActionTimestamp, { addSuffix: true })}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => onDownload(file.id)}>
                                      <Download className="h-5 w-5" />
                                      <span className="sr-only">Download</span>
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Decrypt & Download</p>
                              </TooltipContent>
                            </Tooltip>
                             <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onRemove(file.id)}>
                                      <Trash2 className="h-5 w-5" />
                                      <span className="sr-only">Remove</span>
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Remove File</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                    </TableRow>
                    ))
                )}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
