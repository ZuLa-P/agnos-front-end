
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  filling: { label: "Filling in", cls: "text-teal-700 bg-yellow-100" },
  submitted: { label: "Submitted", cls: "text-green-700 border-green-400 bg-green-100" },
  idle: { label: "Inactive", cls: "text-black border-gray-300 bg-gray-100" },
};

export const SECTIONS = [
  {
    title: "Personal details",
    fields: [
      { key: "first_name", label: "First Name" },
      { key: "middle_name", label: "Middle Name" },
      { key: "last_name", label: "Last Name" },
      { key: "date_of_birth", label: "Date of Birth", format: formatDate },
      { key: "gender", label: "Gender" },
      { key: "nationality", label: "Nationality" },
      { key: "preferred_language", label: "Preferred Language" },
      { key: "religion", label: "Religion" },
    ],
  },
  {
    title: "Contact",
    fields: [
      { key: "phone", label: "Phone Number" },
      { key: "email", label: "Email" },
      { key: "address", label: "Address" },
    ],
  },
  {
    title: "Emergency Contact",
    fields: [
      { key: "emergency_contact_name", label: "Contact Name" },
      { key: "emergency_contact_relationship", label: "Relationship" },
    ],
  },
];