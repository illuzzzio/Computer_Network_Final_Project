export type LastAction = 'Uploaded' | 'Downloaded';

export interface FileTransfer {
  id: string;
  name: string;
  size: number;
  type: string;
  encryptedContent: string;
  key: number;
  uploadTimestamp: Date;
  lastAction: LastAction;
  lastActionTimestamp: Date;
}

export interface AuditEntry {
  id: string;
  fileName: string;
  fileType: string;
  timestamp: Date;
  action: 'Encryption' | 'Decryption' | 'Deletion';
  key: number;
  before: string;
  after: string;
}
