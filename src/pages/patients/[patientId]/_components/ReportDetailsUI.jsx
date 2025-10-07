import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Calendar, User, Image, Zap, Loader2, AlertCircle } from "lucide-react";
import { getReportImageApi } from "../../../../services/doctorService";

export default function ReportDetailsUI({ reportData }) {
  const [reportImages, setReportImages] = useState([]);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(null);

  console.log("reportData:", reportData);

  // Function to fetch image (binary/base64)
  const fetchReportImages = async (reportId) => {
    if (!reportId) {
      console.warn("No report ID provided");
      return;
    }

    setImageLoading(true);
    setImageError(null);

    try {
      const response = await getReportImageApi(reportId);

      const imageData = response.data;

      if (imageData) {
        let imageUrl;

        // Handle ArrayBuffer (binary data)
        if (imageData instanceof ArrayBuffer) {
          const bytes = new Uint8Array(imageData);

          let mimeType = "image/jpeg";

          if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
            if (bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
              mimeType = "image/webp";
            }
          }
          // Check PNG signature
          else if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
            mimeType = "image/png";
          }
          // Check JPEG signature
          else if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
            mimeType = "image/jpeg";
          }
          // Check GIF signature
          else if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
            mimeType = "image/gif";
          }

          // Convert binary to base64
          let binary = "";
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const base64 = btoa(binary);

          imageUrl = `data:${mimeType};base64,${base64}`;
        }
        // Handle string response (already base64 or data URI)
        else if (typeof imageData === "string") {
          // Check if already a data URI
          if (imageData.startsWith("data:image/")) {
            imageUrl = imageData;
          } else {
            // Assume it's base64, detect format
            let mimeType = "image/jpeg";

            if (imageData.startsWith("iVBORw")) mimeType = "image/png";
            else if (imageData.startsWith("UklGR")) mimeType = "image/webp";
            else if (imageData.startsWith("R0lGOD")) mimeType = "image/gif";
            else if (imageData.startsWith("/9j/")) mimeType = "image/jpeg";

            imageUrl = `data:${mimeType};base64,${imageData}`;
          }
          console.log("Processed image URL (string):", imageUrl.substring(0, 100) + "...");
        }
        // Handle object response
        else if (typeof imageData === "object") {
          const base64Data = imageData.image || imageData.data || imageData.base64 || imageData.file;
          if (base64Data) {
            let mimeType = "image/jpeg";

            if (base64Data.startsWith("iVBORw")) mimeType = "image/png";
            else if (base64Data.startsWith("UklGR")) mimeType = "image/webp";
            else if (base64Data.startsWith("R0lGOD")) mimeType = "image/gif";
            else if (base64Data.startsWith("/9j/")) mimeType = "image/jpeg";

            imageUrl = `data:${mimeType};base64,${base64Data}`;
          } else {
            console.warn("Object response but no image data found:", Object.keys(imageData));
          }
        }

        if (imageUrl) {
          setReportImages([imageUrl]);
          setImageError(null);
        } else {
          setReportImages([]);
          setImageError("No valid image data available");
        }
      } else {
        setReportImages([]);
        setImageError("No image data received from server");
      }
    } catch (error) {
      // Set user-friendly error message
      if (error.response?.status === 404) {
        setImageError("No image attached to this report");
      } else if (error.response?.data?.detail) {
        setImageError(error.response.data.detail);
      } else {
        setImageError("Failed to load image");
        toast.error("Failed to load report image.");
      }

      setReportImages([]);
    } finally {
      setImageLoading(false);
    }
  };

  useEffect(() => {
    const reportId = reportData?.report_id || reportData?.id;

    if (reportId) {
      fetchReportImages(reportId);
    } else {
      setReportImages([]);
      setImageError("No report ID available");
    }
  }, [reportData?.report_id, reportData?.id]);

  const report = reportData || {};

  return (
    <div className="w-full mx-auto p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Report Info Box */}
        <div className="bg-gray-800 text-white p-5 sm:p-6 rounded-xl shadow-lg flex-1 lg:max-w-md">
          <h3 className="text-lg sm:text-xl font-bold mb-4 border-b border-white/20 pb-2">
            {report.description || "No Description"}
          </h3>

          <div className="space-y-4">
            {/* Date */}
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Report Date:</span>
                <span className="text-base font-medium">{report.report_date || report.date || "Unknown"}</span>
              </div>
            </div>

            {/* Doctor */}
            <div className="flex items-start">
              <User className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Recording Doctor:</span>
                <span className="text-base font-medium">{report.doctor_name || "N/A"}</span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start">
              <Zap className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
              <div className="ml-3">
                <span className="text-gray-300 block text-sm">Status:</span>
                <span className={`text-base font-semibold ${report.is_done ? "text-green-400" : "text-yellow-400"}`}>
                  {report.is_done ? "Treatment Completed" : "Pending / Initial Record"}
                </span>
              </div>
            </div>

            {/* Questions / Notes */}
            {report.questions && (
              <div className="pt-4 border-t border-white/20">
                <span className="text-gray-300 block text-sm mb-1">Patient Questions/Notes:</span>
                <p className="text-sm italic break-words bg-gray-700 p-3 rounded-lg">{report.questions}</p>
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

          {/* Loading State */}
          {imageLoading && (
            <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
              <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
              <span className="ml-2 text-gray-500">Loading images...</span>
            </div>
          )}

          {/* Success State - Images Found */}
          {!imageLoading && reportImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reportImages.map((src, index) => (
                <div key={index} className="bg-gray-200 rounded-lg overflow-hidden shadow-md border-2 border-gray-300">
                  <img
                    src={src}
                    alt={`Report Image ${index + 1}`}
                    className="w-full h-64 object-contain bg-white"
                    onLoad={() => {
                      console.log(`Image ${index + 1} loaded successfully`);
                    }}
                    onError={(e) => {
                      console.error(`Image ${index + 1} failed to load`);
                      console.error("Failed src:", e.target.src.substring(0, 100) + "...");
                      e.target.src =
                        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE2IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4=";
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Error State - Image Not Found */}
          {!imageLoading && imageError && (
            <div className="bg-amber-50 border-2 border-amber-200 h-64 rounded-lg flex flex-col items-center justify-center">
              <AlertCircle className="w-12 h-12 text-amber-500 mb-3" />
              <span className="text-amber-700 text-sm font-medium">{imageError}</span>
              <span className="text-amber-600 text-xs mt-1">
                The doctor may not have uploaded an image for this report yet.
              </span>
            </div>
          )}

          {/* Empty State - No Error, No Images */}
          {!imageLoading && !imageError && reportImages.length === 0 && (
            <div className="bg-gray-100 h-64 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
              <Image className="w-12 h-12 text-gray-400 mb-2" />
              <span className="text-gray-500 text-sm">No images available.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
