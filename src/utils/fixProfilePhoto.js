export default function fixProfilePhoto(photo) {
  // Handle empty, null, or "None" values
  if (!photo || photo === "None" || photo === "") {
    return "/assets/patient.png";
  }

  // Handle raw base64 - detect format and add proper prefix
  if (photo.startsWith("/9j/")) return `data:image/jpeg;base64,${photo}`;
  if (photo.startsWith("iVBORw")) return `data:image/png;base64,${photo}`;
  if (photo.startsWith("UklGR")) return `data:image/webp;base64,${photo}`;
  if (photo.startsWith("R0lGOD")) return `data:image/gif;base64,${photo}`;

  return "/assets/patient.png";
}
