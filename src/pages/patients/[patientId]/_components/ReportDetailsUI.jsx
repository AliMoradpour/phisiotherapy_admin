import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FileText, Calendar, User, Image, Zap, Loader2 } from 'lucide-react';
import axios from "axios";

export default function ReportDetailsUI({ reportData }) {
  const [reportImages, setReportImages] = useState([]);
  const [imageLoading, setImageLoading] = useState(false);

  // Function to fetch image (base64)
  const fetchReportImages = async (reportId) => {
    if (!reportId) return;
    setImageLoading(true);
    try {
        const { data } = await axios.get(`/api/doctor/reports/${reportId}/image`);
        
        if (data) {
             // Check if data is already a full data URL or just base64
             const imageUrl = data.startsWith('data:') 
               ? data 
               : `data:image/jpeg;base64,${data}`;
             setReportImages([imageUrl]); 
        } else {
             setReportImages([]);
        }
    } catch (error) {
        console.error('Failed to load report image:', error);
        toast.error('Failed to load report image.');
        setReportImages([]);
    } finally {
        setImageLoading(false);
    }
  };

  useEffect(() => {
    if (reportData?.report_id || reportData?.id) {
        fetchReportImages(reportData.report_id || reportData.id);
    } else {
        setReportImages([]);
    }
  }, [reportData?.report_id, reportData?.id]);

  const report = reportData || {};

  return (
    <div className="w-full mx-auto p-4 sm:p-6">
      <h2 className="text-2xl font-bold mb-6 border-b pb-3 text-gray-800 flex items-center">
        <FileText className="w-6 h-6 mr-2 text-teal-600" />
        Report Details #{report.report_id || report.id || 'New'}
      </h2>
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Report Info Box */}
        <div className="bg-gray-800 text-white p-5 sm:p-6 rounded-xl shadow-lg flex-1 lg:max-w-md">
          <h3 className="text-lg sm:text-xl font-bold mb-4 border-b border-white/20 pb-2">
            {report.description || 'No Description'}
          </h3>
          
          <div className="space-y-4">
            {/* Date */}
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Report Date:</span>
                <span className="text-base font-medium">
                  {report.report_date || report.date || 'Unknown'}
                </span>
              </div>
            </div>
            
            {/* Doctor */}
            <div className="flex items-start">
              <User className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Recording Doctor:</span>
                <span className="text-base font-medium">
                  {report.doctor_name || 'N/A'}
                </span> 
              </div>
            </div>
            
            {/* Status */}
            <div className="flex items-start">
              <Zap className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Status:</span>
                <span className={`text-base font-semibold ${
                  report.is_done ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {report.is_done ? 'Treatment Completed' : 'Pending / Initial Record'}
                </span>
              </div>
            </div>

            {/* Questions / Notes */}
            {report.questions && (
                <div className="pt-4 border-t border-white/20">
                    <span className="text-gray-300 block text-sm mb-1">Patient Questions/Notes:</span>
                    <p className="text-sm italic break-words bg-gray-700 p-3 rounded-lg">
                      {report.questions}
                    </p>
                </div>
            )}

          </div>
        </div>

        {/* Report Images / Attachments */}
        <div className="flex-1">
          <h4 className="text-lg font-semibold mb-3 text-gray-800 flex items-center">
            <Image className="w-5 h-5 mr-2" />
            Attachments
          </h4>
          
          {imageLoading && (
            <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
                <span className="ml-2 text-gray-500">Loading images...</span>
            </div>
          )}

          {!imageLoading && reportImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reportImages.map((src, index) => (
                <div
                  key={index}
                  className="bg-gray-200 rounded-lg overflow-hidden shadow-md border-2 border-gray-300"
                >
                  <img 
                    src={src} 
                    alt={`Report Image ${index + 1}`} 
                    className="w-full h-64 object-contain bg-white"
                    onError={(e) => {
                      console.error('Image failed to load');
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE2IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4=';
                    }}
                  />
                </div>
              ))}
            </div>
          ) : !imageLoading ? (
            <div className="bg-gray-100 h-64 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
              <Image className="w-12 h-12 text-gray-400 mb-2" />
              <span className="text-gray-500 text-sm">No images available.</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}