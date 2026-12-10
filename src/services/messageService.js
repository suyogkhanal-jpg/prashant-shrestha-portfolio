import {
  deleteLocalMessage,
  fetchLocalMessages,
  submitLocalMessage,
  updateLocalMessageStatus,
} from "./localPortfolioStore.js";

export async function submitContactMessage(values) {
  const message = {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: String(values.phone ?? "").trim() || null,
    subject: String(values.subject ?? "").trim() || null,
    message: String(values.message ?? "").trim(),
  };

  return submitLocalMessage(message);
}

export async function fetchAdminMessages() {
  return fetchLocalMessages();
}

export async function updateAdminMessageStatus(messageId, status) {
  if (!["new", "read", "archived"].includes(status)) {
    throw new Error("Choose a valid message status.");
  }

  return updateLocalMessageStatus(messageId, status);
}

export async function deleteAdminMessage(messageId) {
  return deleteLocalMessage(messageId);
}
