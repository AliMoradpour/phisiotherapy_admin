export function toLocalDateString() {
  let options = { year: "numeric", month: "long", day: "numeric" };
  let today = new Date().toLocaleDateString("fa-IR", options);

  return today;
}
