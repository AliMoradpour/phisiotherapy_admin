import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Loader2, Plus, Zap, FileText, FolderOpen } from 'lucide-react';
import { fetchDoctorAllDevices } from '../../../../redux/slices/doctorSlice';
import { 
    setCaseModalOpen, 
    setNewReportModalOpen, 
    setDeviceSelectModalOpen, 
    setReportDetailsModalOpen,
    createReport,
    startTreatmentProcess,
    setCurrentReport 
} from '../../../../redux/slices/casesSlice';

// --- Assuming these custom UI imports are available globally ---
import Modal from '../../../../UI/Modal'; 
import Button from '../../../../UI/Button';
import TextInput from '../../../../UI/TextInput';
import ReportDetailsUI from './ReportDetailsUI';

// --- 1. Report Details Modal Container ---

function ReportDetailsModal() {
  const dispatch = useDispatch();
  const { isReportDetailsModalOpen, currentReport } = useSelector((state) => state.cases);

  const handleClose = () => dispatch(setReportDetailsModalOpen(false));

  const title = currentReport ? `Report Details #${currentReport.id || 'New'}` : 'Report Details';

  return (
    <Modal open={isReportDetailsModalOpen} onClose={handleClose} title={title} size="full">
      {currentReport ? (
        <ReportDetailsUI reportData={currentReport} />
      ) : (
        <div className="p-8 text-center text-gray-500">
          <p>No report details to display.</p>
        </div>
      )}
    </Modal>
  );
}

// --- 2. Select Device Modal ---

function SelectDeviceModal() {
  const dispatch = useDispatch();
  const { isDeviceSelectModalOpen, status } = useSelector((state) => state.cases);
  // Devices and loading state are often shared via a common 'doctor' slice
  const { devices, isLoading: devicesLoading } = useSelector((state) => state.doctor); 
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  useEffect(() => {
    // Fetch devices only if the modal is opening and devices haven't been loaded yet
    if (isDeviceSelectModalOpen && devices.length === 0) {
        dispatch(fetchDoctorAllDevices());
    }
  }, [isDeviceSelectModalOpen, devices.length, dispatch]);

  const handleStartProcess = () => {
    if (selectedDeviceId) {
      dispatch(startTreatmentProcess(selectedDeviceId));
    }
  };

  const handleClose = () => {
    dispatch(setDeviceSelectModalOpen(false));
    setSelectedDeviceId(null);
  };

  return (
    <Modal open={isDeviceSelectModalOpen} onClose={handleClose} title="Select Device for Treatment" size="md">
      <div className="space-y-6">
        <p className="text-gray-600">Please select the device to start the 30-minute treatment process.</p>
        
        {devicesLoading && (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-600">Searching for devices...</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto p-1">
          {devices.map((device) => (
            <div
              key={device.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                selectedDeviceId === device.id
                  ? 'border-teal-500 bg-teal-50 shadow-md'
                  : 'border-gray-300 hover:border-teal-400 bg-white'
              }`}
              onClick={() => setSelectedDeviceId(device.id)}
            >
              <Zap size={20} className={`mb-2 ${selectedDeviceId === device.id ? 'text-teal-600' : 'text-gray-500'}`} />
              <p className="font-semibold text-gray-800">{device.name || `Device #${device.id}`}</p>
              <p className="text-xs text-gray-500 truncate">ID: {device.id}</p>
            </div>
          ))}
          {devices.length === 0 && !devicesLoading && (
              <p className='col-span-2 text-center text-red-500'>No devices found!</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" varient="secondary" onClick={handleClose} className="px-6">
            Cancel
          </Button>
          <Button
            varient="primary"
            onClick={handleStartProcess}
            disabled={!selectedDeviceId || status === 'loading'}
            className="px-6"
          >
            Start 30-Minute Treatment
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// --- 3. New Report Modal ---

const newReportSchema = yup.object({
  description: yup.string().required('Description is required.'),
  questions: yup.string(),
  // file field handled manually
}).required();

function NewReportModal() {
  const dispatch = useDispatch();
  const { isNewReportModalOpen, currentCaseId, status } = useSelector((state) => state.cases);
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(newReportSchema),
  });

  const handleClose = () => {
    dispatch(setNewReportModalOpen(false));
    reset();
    setSelectedFile(null);
  };

  const onSubmit = async (data) => {
    if (!currentCaseId) return;

    const formData = new FormData();
    formData.append('description', data.description);
    formData.append('questions', data.questions || '');
    formData.append('is_done', 'false'); // New report starts as not done

    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    // Dispatch createReport, which opens SelectDeviceModal upon success (via extraReducers)
    const result = await dispatch(createReport({ caseId: currentCaseId, reportData: formData }));
    
    if (result.meta.requestStatus === 'fulfilled') {
        // Form reset handled here after success
        reset();
        setSelectedFile(null);
    }
  };

  return (
    <Modal open={isNewReportModalOpen} onClose={handleClose} title="Create New Treatment Report" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        <TextInput
          label="Report Description"
          name="description"
          register={register}
          error={errors.description}
        />
        
        <div className="relative w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">Patient Questions / Notes (Optional)</label>
            <textarea
                {...register("questions")}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Enter patient questions, observations, or special instructions..."
            ></textarea>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Related Image (Optional)</label>
            <input
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-teal-50 file:text-teal-700
                hover:file:bg-teal-100"
            />
            {selectedFile && <p className="mt-2 text-xs text-gray-500">Selected file: {selectedFile.name}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="submit" varient="primary" disabled={status === 'loading'} className="px-6">
            Submit Report & Select Device
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// --- 4. Case Modal (Reports List) ---

function CaseModal() {
  const dispatch = useDispatch();
  const { cases, currentCaseId } = useSelector((state) => state.cases);
  const selectedCase = cases.find(c => c.id === currentCaseId);

  const handleOpenReportDetails = (report) => {
    dispatch(setCurrentReport(report));
    dispatch(setReportDetailsModalOpen(true));
  };

  const handleStartNewReport = () => {
    dispatch(setNewReportModalOpen(true));
  };

  // Reports is the new name for sessions
  const reports = selectedCase?.reports || [];

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center">
            <FolderOpen className="w-6 h-6 mr-2 text-teal-600" />
          Reports for Case: <span className="text-teal-600 ml-2">{selectedCase?.description || 'Loading...'}</span>
        </h3>
        <div className="flex gap-3">
          <Button
            varient="primary"
            className="flex items-center bg-green-500 hover:bg-green-600"
            onClick={handleStartNewReport}
            disabled={!selectedCase}
          >
            <Plus size={16} className="mr-1" />
            New Report
          </Button>
          <Button
            varient="outline"
            onClick={() => dispatch(setCaseModalOpen(false))}
          >
            Close
          </Button>
        </div>
      </div>
      
      {reports.length === 0 ? (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg flex-1 flex items-center justify-center">
          <p>No reports have been recorded for this case. Start the first report.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 flex-1">
          {reports.map((report) => (
            <div 
              key={report.id} 
              className="bg-gray-100 p-4 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={() => handleOpenReportDetails(report)}
            >
              <FileText size={20} className="text-teal-600 mb-2" />
              <p className="font-medium text-gray-900 truncate">Report #{report.id}</p>
              <p className="text-sm text-gray-600 flex items-center mt-1">
                <Zap size={12} className="mr-1" />
                Date: {report.date || 'N/A'}
              </p>
              <p className={`text-xs font-semibold mt-2 ${report.is_done ? 'text-green-600' : 'text-yellow-600'}`}>
                Status: {report.is_done ? 'Completed' : 'In Progress'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* RENDER SUB-MODALS - Using Redux state to control their visibility */}
      <NewReportModal />
      <SelectDeviceModal />
      <ReportDetailsModal />
    </div>
  );
}

// Export a single component that acts as a container for the main Case Modal
export default function CaseModalsContainer() {
    const { isCaseModalOpen } = useSelector(state => state.cases);

    return (
        <Modal open={isCaseModalOpen} onClose={() => setCaseModalOpen(false)} title="Case Reports" size="full" showCloseButton={false} closeOnOverlayClick={false}>
            <CaseModal />
        </Modal>
    );
}
