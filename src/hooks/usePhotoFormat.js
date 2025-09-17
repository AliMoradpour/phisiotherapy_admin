const fixProfilePhoto = (photo) => {
    if (!photo || photo === "None") return "/assets/patient.png";
    if (photo.startsWith("data:image/")) return photo;
    if (photo.startsWith("dataimage/")) {
      const base64Part = photo.substring(photo.indexOf("/9j/"));
      return `data:image/jpeg;base64,${base64Part}`;
    }
    if (photo.startsWith("/9j/") || photo.startsWith("iVBORw") || photo.startsWith("UklGR")) {
      return `data:image/jpeg;base64,${photo}`;
    }
    if (photo.includes("base64,")) {
      return `data:image/jpeg;${photo}`;
    }
    return photo;
  };

  export default fixProfilePhoto