import { create } from 'zustand';
import { ContractTemplate, Partner, Contract } from '@/types';

interface ContractStore {
  templates: ContractTemplate[];
  partners: Partner[];
  contracts: Contract[];
  
  addTemplate: (template: Omit<ContractTemplate, 'id' | 'createdAt'>) => void;
  deleteTemplate: (id: string) => void;
  
  addPartner: (partner: Omit<Partner, 'id' | 'createdAt'>) => void;
  deletePartner: (id: string) => void;
  
  createContract: (templateId: string, partnerId: string) => void;
  updateContractStatus: (id: string, status: Contract['status']) => void;
  uploadPartnerSigned: (id: string, fileUrl: string) => void;
  uploadFinalScan: (id: string, fileUrl: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);
const now = () => new Date().toISOString();

export const useContractStore = create<ContractStore>((set) => ({
  templates: [
    {
      id: 't1',
      name: '服务合同模板',
      fileUrl: '#',
      createdAt: '2024-01-15T10:00:00Z',
      createdBy: '1',
    },
    {
      id: 't2',
      name: '采购合同模板',
      fileUrl: '#',
      createdAt: '2024-01-16T14:30:00Z',
      createdBy: '1',
    },
  ],
  
  partners: [
    {
      id: 'p1',
      name: '北京科技有限公司',
      email: 'partner@example.com',
      inviteCode: 'INVITE123',
      createdAt: '2024-01-10T09:00:00Z',
    },
    {
      id: 'p2',
      name: '上海贸易有限公司',
      email: 'shanghai@example.com',
      inviteCode: 'INVITE456',
      createdAt: '2024-01-12T11:00:00Z',
    },
  ],
  
  contracts: [
    {
      id: 'c1',
      templateId: 't1',
      templateName: '服务合同模板',
      partnerId: 'p1',
      partnerName: '北京科技有限公司',
      status: 'pending',
      createdAt: '2024-01-17T09:00:00Z',
      updatedAt: '2024-01-17T09:00:00Z',
    },
    {
      id: 'c2',
      templateId: 't2',
      templateName: '采购合同模板',
      partnerId: 'p1',
      partnerName: '北京科技有限公司',
      status: 'uploaded_by_partner',
      partnerSignedUrl: '#',
      createdAt: '2024-01-18T10:00:00Z',
      updatedAt: '2024-01-19T15:00:00Z',
    },
    {
      id: 'c3',
      templateId: 't1',
      templateName: '服务合同模板',
      partnerId: 'p2',
      partnerName: '上海贸易有限公司',
      status: 'completed',
      partnerSignedUrl: '#',
      finalScanUrl: '#',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-20T16:00:00Z',
    },
  ],
  
  addTemplate: (template) => set((state) => ({
    templates: [...state.templates, {
      ...template,
      id: generateId(),
      createdAt: now(),
    }],
  })),
  
  deleteTemplate: (id) => set((state) => ({
    templates: state.templates.filter(t => t.id !== id),
  })),
  
  addPartner: (partner) => set((state) => ({
    partners: [...state.partners, {
      ...partner,
      id: generateId(),
      createdAt: now(),
    }],
  })),
  
  deletePartner: (id) => set((state) => ({
    partners: state.partners.filter(p => p.id !== id),
  })),
  
  createContract: (templateId, partnerId) => set((state) => {
    const template = state.templates.find(t => t.id === templateId);
    const partner = state.partners.find(p => p.id === partnerId);
    if (!template || !partner) return state;
    
    return {
      contracts: [...state.contracts, {
        id: generateId(),
        templateId,
        templateName: template.name,
        partnerId,
        partnerName: partner.name,
        status: 'pending',
        createdAt: now(),
        updatedAt: now(),
      }],
    };
  }),
  
  updateContractStatus: (id, status) => set((state) => ({
    contracts: state.contracts.map(c =>
      c.id === id ? { ...c, status, updatedAt: now() } : c
    ),
  })),
  
  uploadPartnerSigned: (id, fileUrl) => set((state) => ({
    contracts: state.contracts.map(c =>
      c.id === id ? { ...c, partnerSignedUrl: fileUrl, status: 'uploaded_by_partner', updatedAt: now() } : c
    ),
  })),
  
  uploadFinalScan: (id, fileUrl) => set((state) => ({
    contracts: state.contracts.map(c =>
      c.id === id ? { ...c, finalScanUrl: fileUrl, status: 'completed', updatedAt: now() } : c
    ),
  })),
}));
