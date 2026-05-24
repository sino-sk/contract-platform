import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Download, 
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { contractService, Contract } from '@/services/contractService';
import { useAuthStore } from '@/store/authStore';

const statusConfig = {
  pending: { label: '待处理', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  uploaded_by_partner: { label: '乙方已上传', color: 'bg-blue-100 text-blue-800', icon: AlertCircle },
  completed: { label: '已完成', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
};

export function HomePage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      const data = await contractService.getContracts();
      setContracts(data);
    } catch (error) {
      console.error('加载合同失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.template_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.partner_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || contract.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: contracts.length,
    pending: contracts.filter(c => c.status === 'pending').length,
    uploaded: contracts.filter(c => c.status === 'uploaded_by_partner').length,
    completed: contracts.filter(c => c.status === 'completed').length,
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">全部合同</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">待处理</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">乙方已上传</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{stats.uploaded}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">已完成</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索合同名称或乙方..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent w-full md:w-64"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="all">全部状态</option>
                <option value="pending">待处理</option>
                <option value="uploaded_by_partner">乙方已上传</option>
                <option value="completed">已完成</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredContracts.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无合同</p>
            </div>
          ) : (
            filteredContracts.map((contract) => {
              const StatusIcon = statusConfig[contract.status].icon;
              
              return (
                <div 
                  key={contract.id}
                  className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/contracts/${contract.id}`)}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{contract.template_name}</h3>
                        <p className="text-sm text-gray-500">{contract.partner_name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${statusConfig[contract.status].color}`}>
                        <StatusIcon className="w-4 h-4" />
                        {statusConfig[contract.status].label}
                      </span>
                      
                      <span className="text-sm text-gray-400">{formatDate(contract.created_at)}</span>
                      
                      <div className="flex items-center gap-3">
                        {profile?.role === 'partner' && contract.status === 'pending' && (
                          <span className="text-sm text-primary font-medium">点击上传盖章版</span>
                        )}
                        
                        {profile?.role === 'admin' && contract.status === 'uploaded_by_partner' && (
                          <span className="text-sm text-green-600 font-medium">点击上传扫描件</span>
                        )}
                        
                        {(contract.status === 'uploaded_by_partner' || contract.status === 'completed') && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const url = contract.status === 'completed' ? contract.final_scan_url : contract.partner_signed_url;
                              if (url) window.open(url, '_blank');
                            }}
                            className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                          >
                            <Download className="w-4 h-4" />
                            下载
                          </button>
                        )}
                        
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
