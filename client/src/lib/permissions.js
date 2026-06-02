/** What each role may change in the UI (must match server routes). */

export function canAddHospitals(role) {
  return role === "admin";
}

export function canEditHospitals(role) {
  return role === "admin" || role === "hospital_staff";
}

export function canDeleteHospitals(role) {
  return role === "admin";
}

export function canAddBloodBanks(role) {
  return role === "admin";
}

export function canEditBloodBanks(role) {
  return role === "admin" || role === "blood_bank_staff";
}

export function canDeleteBloodBanks(role) {
  return role === "admin";
}

export function canManagePatients(role) {
  return role === "hospital_staff";
}

export function canManageDonors(role) {
  return role === "blood_bank_staff";
}

export function canManageInventory(role) {
  return role === "blood_bank_staff";
}

export function canCreateRequests(role) {
  return role === "hospital_staff";
}

export function canManageRequestStatus(role) {
  return role === "blood_bank_staff";
}

export function isAdminReadOnlyData(role) {
  return role === "admin";
}

export function isInventoryReadOnly(role) {
  return role === "admin" || role === "hospital_staff";
}
