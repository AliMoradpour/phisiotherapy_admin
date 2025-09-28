import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import Button from '../../UI/Button';
import TextInput from '../../UI/TextInput';
import Modal from '../../UI/Modal';
import { createCase, deleteCase, updateCaseStatus, setCurrentCaseId, setCaseModalOpen } from '../../store/slices/casesSlice';
import { Plus, Trash2, CheckSquare, Loader2, FolderOpen } from 'lucide-react';
import CaseModal from './CaseModal';

export default function CasesList() {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const { cases, status, isCaseModalOpen, currentCaseId } = useSelector((state) => state.cases);
  const [newCaseDescription, setNewCaseDescription] = useState('');
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);

  const handleOpenCaseModal = (caseId) => {
    dispatch(setCurrentCaseId(caseId));
    dispatch(setCaseModalOpen(true));
  };

  const handleCreateCase = async () => {
    if (newCaseDescription.trim()) {
      await dispatch(createCase({ 
        patient_id: Number(patientId), 
        description: newCaseDescription, 
        status: 'Open', 
        reports: [] // Initialize reports array
      }));
      setNewCaseDescription('');
      setIsNewCaseModalOpen(false);
    }
  };

  const handleDeleteCase = async (caseId) => {
    // Implement simple confirmation (assuming Modal or native confirm dialog is okay for simple actions)
    if (window.confirm('آیا مطمئنید که می‌خواهید این پرونده را حذف کنید؟')) {
      setIsDeleting(caseId);
      await dispatch(deleteCase(caseId));
      setIsDeleting(null);
    }
  };

  const handleUpdateStatus = (caseItem, status) => {
    if (caseItem.status !== status) {
      dispatch(updateCaseStatus({ caseId: caseItem.id, status }));
    }
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case 'Open': return 'bg-green-100 text-green-700 border-green-300';
      case 'Closed': return 'bg-red-100 text-red-700 border-red-300';
      case 'On Hold': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-xl mt-8">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">پرونده‌های بیمار (Cases)</h2>
        <Button
          varient="primary"
          className="flex items-center text-sm"
          onClick={() => setIsNewCaseModalOpen(true)}
        >
          <Plus size={16} className="ml-1" />
          پرونده جدید
        </Button>
      </div>
      
      {status === 'loading' && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          <p className="mr-2 text-gray-600">در حال بارگذاری پرونده‌ها...</p>
        </div>
      )}
      
      {status === 'succeeded' && cases.length === 0 && (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          <FolderOpen className="w-10 h-10 mx-auto mb-3" />
          <p>این بیمار پرونده‌ای ندارد. یک پرونده جدید ایجاد کنید.</p>
        </div>
      )}

      {status === 'succeeded' && cases.length > 0 && (
        <div className="space-y-4">
          {cases.map((caseItem) => (
            <div key={caseItem.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center transition-shadow duration-200 hover:shadow-md">
              <div className="flex-1 min-w-0 mb-3 md:mb-0">
                <p className="font-semibold text-lg text-gray-900 truncate" onClick={() => handleOpenCaseModal(caseItem.id)} style={{ cursor: 'pointer' }}>
                  {caseItem.description}
                </p>
                <span className={`text-xs font-medium px-2 py-1 rounded-full border mt-1 inline-block ${getStatusClasses(caseItem.status)}`}>
                  وضعیت: {caseItem.status}
                </span>
                <p className="text-sm text-gray-500 mt-1">گزارش‌ها: {caseItem.reports?.length || 0}</p>
              </div>

              <div className="flex flex-wrap gap-2 md:ml-4">
                <Button
                  varient="outline"
                  className="flex items-center justify-center text-xs px-3 py-1.5"
                  onClick={() => handleOpenCaseModal(caseItem.id)}
                >
                  <FolderOpen size={14} className="ml-1" />
                  گزارش‌ها
                </Button>
                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-teal-500 hover:bg-teal-600"
                  onClick={() => handleUpdateStatus(caseItem, caseItem.status === 'Open' ? 'Closed' : 'Open')}
                >
                  <CheckSquare size={14} className="ml-1" />
                  {caseItem.status === 'Open' ? 'بستن' : 'باز کردن'}
                </Button>
                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-red-500 hover:bg-red-600"
                  disabled={isDeleting === caseItem.id}
                  onClick={() => handleDeleteCase(caseItem.id)}
                >
                  {isDeleting === caseItem.id ? (
                    <Loader2 size={14} className="ml-1 animate-spin" />
                  ) : (
                    <Trash2 size={14} className="ml-1" />
                  )}
                  حذف
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for creating a new case */}
      <Modal open={isNewCaseModalOpen} onClose={() => setIsNewCaseModalOpen(false)} title="ایجاد پرونده جدید" size="sm">
        <div className="space-y-4">
          <TextInput
            label="توضیحات پرونده"
            name="caseDescription"
            value={newCaseDescription}
            onChange={(e) => setNewCaseDescription(e.target.value)}
            // Assuming TextInput handles props correctly
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" varient="secondary" onClick={() => setIsNewCaseModalOpen(false)} className="px-6">
              لغو
            </Button>
            <Button
              varient="primary"
              onClick={handleCreateCase}
              disabled={!newCaseDescription.trim() || status === 'loading'}
              className="px-6"
            >
              ایجاد
            </Button>
          </div>
        </div>
      </Modal>

      {/* Case Reports Modal */}
      <Modal open={isCaseModalOpen} onClose={() => dispatch(setCaseModalOpen(false))} title="گزارش‌های پرونده" size="full" showCloseButton={false} closeOnOverlayClick={false}>
        <CaseModal />
      </Modal>
    </div>
  );
}
