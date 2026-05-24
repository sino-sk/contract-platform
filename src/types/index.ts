export interface User {
  id: string;
  email: string;
  role: 'admin' | 'partner';
  name?: string;
}

export interface ContractTemplate {
  id: string;
  name: string;
  fileUrl: string;
  createdAt: string;
  createdBy: string;
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  inviteCode: string;
  createdAt: string;
}

export type ContractStatus = 'pending' | 'uploaded_by_partner' | 'completed';

export interface Contract {
  id: string;
  templateId: string;
  templateName: string;
  partnerId: string;
  partnerName: string;
  status: ContractStatus;
  partnerSignedUrl?: string;
  finalScanUrl?: string;
  createdAt: string;
  updatedAt: string;
}
