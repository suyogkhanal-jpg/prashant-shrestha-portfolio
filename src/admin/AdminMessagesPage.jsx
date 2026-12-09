import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  deleteAdminMessage,
  fetchAdminMessages,
  updateAdminMessageStatus,
} from "../services/messageService.js";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");

    fetchAdminMessages()
      .then((data) => {
        if (active) {
          setMessages(data);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load messages.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  async function changeStatus(messageId, status) {
    setActionError("");
    setSuccess("");

    try {
      const updated = await updateAdminMessageStatus(messageId, status);
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? { ...message, status: updated.status } : message,
        ),
      );
      setSuccess("Message status updated.");
    } catch (updateError) {
      setActionError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update message status.",
      );
    }
  }

  async function removeMessage(messageId) {
    setActionError("");
    setSuccess("");
    setDeletingId(messageId);

    try {
      await deleteAdminMessage(messageId);
      setMessages((current) =>
        current.filter((message) => message.id !== messageId),
      );
      setConfirmingDeleteId(null);
      setSuccess("Message deleted.");
    } catch (deleteError) {
      setActionError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete message.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="admin-content-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Inbox</p>
          <h2>Contact messages</h2>
          <p>Review incoming messages, update their status, or remove them.</p>
        </div>
      </div>
      {success && <p className="admin-success" role="status">{success}</p>}
      {actionError && <p className="admin-alert" role="alert">{actionError}</p>}
      {error && (
        <div className="admin-data-error" role="alert">
          <p>{error}</p>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </button>
        </div>
      )}
      {isLoading ? (
        <p className="admin-inline-status" aria-live="polite" aria-busy="true">
          Loading messages…
        </p>
      ) : !error && messages.length ? (
        <div className="admin-message-list">
          {messages.map((message) => (
            <article className="admin-message-card" key={message.id}>
              <header className="admin-message-heading">
                <div>
                  <h3>{message.subject || "No subject"}</h3>
                  <p>
                    From <strong>{message.name}</strong> ·{" "}
                    <a href={`mailto:${message.email}`}>{message.email}</a>
                    {message.phone && ` · ${message.phone}`}
                  </p>
                </div>
                <time dateTime={message.created_at}>
                  {new Date(message.created_at).toLocaleString()}
                </time>
              </header>
              <p className="admin-message-body">{message.message}</p>
              <footer className="admin-record-actions">
                <label className="admin-message-status">
                  <span>Status</span>
                  <select
                    value={message.status}
                    onChange={(event) =>
                      void changeStatus(message.id, event.target.value)
                    }
                    aria-label={`Status for message from ${message.name}`}
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
                {confirmingDeleteId === message.id ? (
                  <>
                    <span className="admin-delete-prompt">Delete this message?</span>
                    <button
                      className="admin-text-button admin-text-danger"
                      type="button"
                      onClick={() => void removeMessage(message.id)}
                      disabled={deletingId === message.id}
                    >
                      {deletingId === message.id ? "Deleting…" : "Confirm delete"}
                    </button>
                    <button
                      className="admin-text-button"
                      type="button"
                      onClick={() => setConfirmingDeleteId(null)}
                      disabled={deletingId === message.id}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    className="admin-text-button admin-text-danger"
                    type="button"
                    onClick={() => setConfirmingDeleteId(message.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete
                  </button>
                )}
              </footer>
            </article>
          ))}
        </div>
      ) : (
        !error && (
          <div className="admin-empty-state">
            <h3>Your inbox is empty</h3>
            <p>Messages submitted through the public contact form will appear here.</p>
          </div>
        )
      )}
    </section>
  );
}
