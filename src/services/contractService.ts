import { supabase } from '@/lib/supabase';

export interface ContractTemplate {
  id: string;
  name: string;
  file_url: string;
  file_name?: string;
  created_at: string;
  created_by: string;
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  invite_code: string;
  user_id?: string;
  created_at: string;
}

export type ContractStatus = 'pending' | 'uploaded_by_partner' | 'completed';

export interface Contract {
  id: string;
  template_id: string;
  template_name: string;
  partner_id: string;
  partner_name: string;
  status: ContractStatus;
  template_file_url?: string;
  partner_signed_url?: string;
  partner_signed_name?: string;
  final_scan_url?: string;
  final_scan_name?: string;
  created_at: string;
  updated_at: string;
}

export const contractService = {
  async getTemplates(): Promise<ContractTemplate[]> {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async uploadTemplate(name: string, file: File): Promise<ContractTemplate> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `templates/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('contracts')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('contracts')
      .getPublicUrl(filePath);

    const { data, error } = await supabase
      .from('templates')
      .insert({
        name,
        file_url: publicUrl,
        file_name: file.name,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteTemplate(id: string): Promise<void> {
    const { error } = await supabase
      .from('templates')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  async getPartners(): Promise<Partner[]> {
    const { data, error } = await supabase
      .from('partners')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async createPartner(name: string, email: string): Promise<Partner> {
    const inviteCode = 'INVITE' + Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const { data, error } = await supabase
      .from('partners')
      .insert({
        name,
        email,
        invite_code: inviteCode,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deletePartner(id: string): Promise<void> {
    const { error } = await supabase
      .from('partners')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  async getContracts(): Promise<Contract[]> {
    const { data, error } = await supabase
      .from('contracts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async createContract(templateId: string, partnerId: string): Promise<Contract> {
    const { data: template } = await supabase
      .from('templates')
      .select('*')
      .eq('id', templateId)
      .single();

    const { data: partner } = await supabase
      .from('partners')
      .select('*')
      .eq('id', partnerId)
      .single();

    if (!template || !partner) throw new Error('模板或乙方不存在');

    const { data, error } = await supabase
      .from('contracts')
      .insert({
        template_id: templateId,
        template_name: template.name,
        partner_id: partnerId,
        partner_name: partner.name,
        template_file_url: template.file_url,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async uploadPartnerSigned(contractId: string, file: File): Promise<Contract> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `partner-signed/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('contracts')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('contracts')
      .getPublicUrl(filePath);

    const { data, error } = await supabase
      .from('contracts')
      .update({
        partner_signed_url: publicUrl,
        partner_signed_name: file.name,
        status: 'uploaded_by_partner',
      })
      .eq('id', contractId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async uploadFinalScan(contractId: string, file: File): Promise<Contract> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `final-scans/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('contracts')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('contracts')
      .getPublicUrl(filePath);

    const { data, error } = await supabase
      .from('contracts')
      .update({
        final_scan_url: publicUrl,
        final_scan_name: file.name,
        status: 'completed',
      })
      .eq('id', contractId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteContract(id: string): Promise<void> {
    const { error } = await supabase
      .from('contracts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};
