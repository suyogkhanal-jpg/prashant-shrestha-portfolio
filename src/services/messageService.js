import { getSupabaseClient } from "../lib/supabaseClient.js";
import { isLocalDataMode } from "./dataProvider.js";
import {
  deleteLocalMessage,
  fetchLocalMessages,
  submitLocalMessage,
  updateLocalMessageStatus,
} from "./localPortfolioStore.js";

function assertSuccess(result, action) {
  if (result.error) {
    throw new Error(`${action}: ${result.error.message}`);
  }

  return result.data;
}

export async function submitContactMessage(values) {
  const message = {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: String(values.phone ?? "").trim() || null,
    subject: String(values.subject ?? "").trim() || null,
    message: String(values.message ?? "").trim(),
  };

  if (isLocalDataMode()) {
    return submitLocalMessage(message);
  }

  const result = await getSupabaseClient()
    .from("messages")
    .insert(message)
    .select("id, name, email, status, created_at")
    .single();

  return assertSuccess(result, "Could not send your message");
}

export async function fetchAdminMessages() {
  if (isLocalDataMode()) {
    return fetchLocalMessages();
  }

  const result = await getSupabaseClient()
    .from("messages")
    .select("id, name, email, phone, subject, message, status, created_at")
    .order("created_at", { ascending: false });

  return assertSuccess(result, "Could not load messages");
}

export async function updateAdminMessageStatus(messageId, status) {
  if (!["new", "read", "archived"].includes(status)) {
    throw new Error("Choose a valid message status.");
  }

  if (isLocalDataMode()) {
    return updateLocalMessageStatus(messageId, status);
  }

  const result = await getSupabaseClient()
    .from("messages")
    .update({ status })
    .eq("id", messageId)
    .select("id, status")
    .single();

  return assertSuccess(result, "Could not update message status");
}

export async function deleteAdminMessage(messageId) {
  if (isLocalDataMode()) {
    return deleteLocalMessage(messageId);
  }

  const result = await getSupabaseClient()
    .from("messages")
    .delete()
    .eq("id", messageId)
    .select("id")
    .single();

  return assertSuccess(result, "Could not delete message");
}
