import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Download, 
  Upload, 
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Calendar,
  Building2
} from 'lucide-react';
import { contractService, Contract } from '@/services/contractService';
import { useAuthStore } from '@/store/authStore';

const statusConfig = {
  pending: { label: '待处理', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  uploaded_by_partner: { label: '乙方已上传', color: 'bg-blue-100 text-blue-800', icon: AlertCircle },
  completed: { label: '已完成', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
};

export function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (id) {
      loadContract();
    }
  }, [id]);

  const loadContract = async () => {
    try {
      const contracts = await contractService.getContracts();
      const found = contracts.find(c => c.id === id);
      setContract(found || null);
    } catch (error) {
      console.error('加载合同失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadPartnerSigned = async () => {
    if (!selectedFile || !contract) return;
    
    setUploading(true);
    try {
      const updated = await contractService.uploadPartnerSigned(contract.id, selectedFile);
      setContract(updated);
      setSelectedFile(null);
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadFinalScan = async () => {
    if (!selectedFile || !contract) return;
    
    setUploading(true);
    try {
      const updated = await contractService.uploadFinalScan(contract.id, selectedFile);
      setContract(updated);
      setSelectedFile(null);
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">合同不存在</p>
        <button 
          onClick={() => navigate('/')}
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          返回首页
        </button>
      </div>
    );
  }

  const StatusIcon = statusConfig[contract.status].icon;

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>返回合同列表</span>
      </button>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{contract.template_name}</h1>
                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${statusConfig[contract.status].color}`}>
                  <StatusIcon className="w-4 h-4" />
                  {statusConfig[contract.status].label}
                </span>
              </div>
              <div className="flex flex-wrap gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  <span>{contract.partner_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>创建于 {formatDate(contract.created_at)}</span>
                </div>
                {contract.updated_at !== contract.created_at && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>更新于 {formatDate(contract.updated_at)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">文件管理</h2>
          
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                    <FileText className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">合同模板</h3>
                    <p className="text-sm text-gray-500">标准合同模板文件</p>
                  </div>
                </div>
                {contract.template_file_url && (
                  <button 
                    onClick={() => window.open(contract.template_file_url, '_blank')}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    下载模板
                  </button>
                )}
              </div>
            </div>

            {contract.status === 'pending' && profile?.role === 'partner' && (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">上传盖章合同</h3>
                <p className="text-sm text-gray-500 mb-4">请下载模板并盖章后上传</p>
                
                {selectedFile ? (
                  <div className="mb-4">
                    <p className="text-primary font-medium">{selectedFile.name}</p>
                    <div className="flex gap-3 justify-center mt-4">
                      <button 
                        onClick={() => setSelectedFile(null)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        重新选择
                      </button>
                      <button 
                        onClick={handleUploadPartnerSigned}
                        disabled={uploading}
                        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploading ? '上传中...' : '确认上传'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                    选择文件
                  </button>
                )}
              </div>
            )}

            {contract.status === 'uploaded_by_partner' && (
              <>
                <div className="bg-blue-50 rounded-xl p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                        <FileText className="w-7 h-7 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">乙方盖章合同</h3>
                        <p className="text-sm text-blue-600">{contract.partner_signed_name || '已由乙方上传盖章版'}</p>
                      </div>
                    </div>
                    {contract.partner_signed_url && (
                      <button 
                        onClick={() => window.open(contract.partner_signed_url, '_blank')}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        下载
                      </button>
                    )}
                  </div>
                </div>

                {profile?.role === 'admin' && (
                  <div className="border-2 border-dashed border-green-300 rounded-xl p-8 text-center hover:border-green-500 transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Upload className="w-12 h-12 text-green-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-900 mb-2">上传最终扫描件</h3>
                    <p className="text-sm text-gray-500 mb-4">下载乙方盖章合同，盖章后上传最终扫描件</p>
                    
                    {selectedFile ? (
                      <div className="mb-4">
                        <p className="text-green-600 font-medium">{selectedFile.name}</p>
                        <div className="flex gap-3 justify-center mt-4">
                          <button 
                            onClick={() => setSelectedFile(null)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            重新选择
                          </button>
                          <button 
                            onClick={handleUploadFinalScan}
                            disabled={uploading}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {uploading ? '上传中...' : '确认上传'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Upload className="w-5 h-5" />
                        选择文件
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            {contract.status === 'completed' && contract.final_scan_url && (
              <div className="bg-green-50 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">最终扫描件</h3>
                      <p className="text-sm text-green-600">{contract.final_scan_name || '合同已完成签署，可下载存档'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => window.open(contract.final_scan_url, '_blank')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    下载存档
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">签署流程</h2>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            
            <div className="space-y-6">
              <div className="relative pl-12">
                <div className={`absolute left-4 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  contract.status !== 'pending' ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                }`}>
                  {contract.status !== 'pending' && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">甲方上传合同模板</h3>
                  <p className="text-sm text-gray-500">创建合同并上传标准模板</p>
                </div>
              </div>

              <div className="relative pl-12">
                <div className={`absolute left-4 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  contract.status === 'uploaded_by_partner' || contract.status === 'completed' ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                }`}>
                  {(contract.status === 'uploaded_by_partner' || contract.status === 'completed') && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">乙方下载并盖章</h3>
                  <p className="text-sm text-gray-500">乙方下载模板，盖章后上传</p>
                </div>
              </div>

              <div className="relative pl-12">
                <div className={`absolute left-4 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  contract.status === 'completed' ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                }`}>
                  {contract.status === 'completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">甲方盖章并上传扫描件</h3>
                  <p className="text-sm text-gray-500">甲方下载乙方盖章版，盖章后上传最终扫描件</p>
                </div>
              </div>

              <div className="relative pl-12">
                <div className={`absolute left-4 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  contract.status === 'completed' ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                }`}>
                  {contract.status === 'completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">乙方下载存档</h3>
                  <p className="text-sm text-gray-500">乙方下载最终扫描件存档</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
