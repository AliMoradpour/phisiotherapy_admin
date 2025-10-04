export default function fixProfilePhoto(photo) {
  if (!photo || photo === "None") return "/assets/patient.png";

  // Already a complete data URI - return as-is
  if (photo.startsWith("data:image/")) return photo;

  // Handle raw base64 - detect format and add proper prefix
  if (photo.startsWith("/9j/")) return `data:image/jpeg;base64,${photo}`;
  if (photo.startsWith("iVBORw")) return `data:image/png;base64,${photo}`;
  if (photo.startsWith("UklGR")) return `data:image/webp;base64,${photo}`;
  if (photo.startsWith("R0lGOD")) return `data:image/gif;base64,${photo}`;

  // Fallback for unknown format - assume JPEG
  return `data:image/jpeg;base64,${photo}`;
}