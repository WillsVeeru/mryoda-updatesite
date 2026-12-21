/** Start a new doctor selection with the safety check. Clinical routing is supplied separately. */
export function doctorListingHref(specialty = "General Physician", city = "Hyderabad"): string {
  const step = `doctor-listing.html?specialty=${encodeURIComponent(specialty)}&city=${encodeURIComponent(city)}&screen=1`;
  return `/find-doctors/flow/?step=${encodeURIComponent(step)}`;
}
