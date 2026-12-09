import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  fetchAdminSocialSettings,
  saveAdminSocialSettings,
} from "../services/adminContentService.js";
import { validateSocialLinks } from "../utils/socialLinks.js";

const emptyLink = { label: "", url: "" };

export default function AdminSocialLinksPage() {
  const [links, setLinks] = useState([]);
  const [isPublic, setIsPublic] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [formValue, setFormValue] = useState(emptyLink);
  const [confirmingDeleteIndex, setConfirmingDeleteIndex] = useState(null);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError("");

    fetchAdminSocialSettings()
      .then((settings) => {
        if (isActive) {
          setLinks(settings.links);
          setIsPublic(settings.isPublic);
          setIsDirty(false);
        }
      })
      .catch((loadError) => {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load social links.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [retryCount]);

  function startAdd() {
    setEditingIndex(null);
    setFormValue(emptyLink);
    setFormError("");
    setIsFormOpen(true);
  }

  function startEdit(index) {
    setEditingIndex(index);
    setFormValue(links[index]);
    setFormError("");
    setIsFormOpen(true);
  }

  function cancelEdit() {
    setIsFormOpen(false);
    setEditingIndex(null);
    setFormValue(emptyLink);
    setFormError("");
  }

  function handleLinkSubmit(event) {
    event.preventDefault();
    setFormError("");

    try {
      const updatedLink = validateSocialLinks([formValue])[0];
      const updatedLinks = [...links];

      if (editingIndex === null) {
        updatedLinks.push(updatedLink);
      } else {
        updatedLinks[editingIndex] = updatedLink;
      }

      setLinks(updatedLinks);
      setIsDirty(true);
      setSuccess("");
      cancelEdit();
    } catch (validationError) {
      setFormError(
        validationError instanceof Error
          ? validationError.message
          : "The social link is invalid.",
      );
    }
  }

  function deleteLink(index) {
    setLinks((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setIsDirty(true);
    setConfirmingDeleteIndex(null);
    setSuccess("");
  }

  async function handleSaveSettings() {
    setSaveError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const settings = await saveAdminSocialSettings(links, isPublic);
      setLinks(settings.setting_value);
      setIsPublic(settings.is_public);
      setIsDirty(false);
      setSuccess("Social links saved.");
    } catch (saveError) {
      setSaveError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save social links.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="admin-content-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Website settings</p>
          <h2>Social links</h2>
          <p>
            Add only social or website URLs you want to share. Links stay
            private until you choose to publish them.
          </p>
        </div>
        <button
          className="admin-button admin-button-primary"
          type="button"
          onClick={startAdd}
          disabled={isLoading || Boolean(error) || isFormOpen}
        >
          <Plus size={16} aria-hidden="true" />
          Add link
        </button>
      </div>

      {success && (
        <p className="admin-success" role="status">
          {success}
        </p>
      )}
      {isDirty && (
        <p className="admin-unsaved-note" role="status">
          Unsaved changes. Save changes to update the public settings.
        </p>
      )}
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
      {saveError && (
        <p className="admin-alert" role="alert">
          {saveError}
        </p>
      )}

      {isLoading ? (
        <p className="admin-inline-status" aria-live="polite" aria-busy="true">
          Loading social links…
        </p>
      ) : !error ? (
        <>
          <label className="admin-checkbox-field admin-setting-toggle">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(event) => {
                setIsPublic(event.target.checked);
                setIsDirty(true);
                setSuccess("");
              }}
            />
            <span>
              <strong>Publish social links on the public portfolio</strong>
              <small>
                Turning this off keeps the links hidden without deleting them.
              </small>
            </span>
          </label>

          {isFormOpen && (
            <form className="admin-edit-form admin-social-form" onSubmit={handleLinkSubmit}>
              <div className="admin-form-heading">
                <h3>{editingIndex === null ? "Add social link" : "Edit social link"}</h3>
                <button
                  className="admin-text-button"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              </div>
              <div className="admin-form-grid">
                <div className="admin-form-field">
                  <label htmlFor="social-label">Link label</label>
                  <input
                    id="social-label"
                    name="label"
                    type="text"
                    value={formValue.label}
                    onChange={(event) =>
                      setFormValue((current) => ({
                        ...current,
                        label: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="admin-form-field">
                  <label htmlFor="social-url">URL</label>
                  <input
                    id="social-url"
                    name="url"
                    type="url"
                    value={formValue.url}
                    onChange={(event) =>
                      setFormValue((current) => ({
                        ...current,
                        url: event.target.value,
                      }))
                    }
                    placeholder="https://example.com"
                    required
                  />
                  <small>Only HTTP and HTTPS links are accepted.</small>
                </div>
              </div>
              {formError && (
                <p className="admin-alert" role="alert">
                  {formError}
                </p>
              )}
              <div className="admin-form-actions">
                <button className="admin-button admin-button-primary" type="submit">
                  {editingIndex === null ? "Add link" : "Update link"}
                </button>
                <button
                  className="admin-button admin-button-secondary"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {links.length > 0 ? (
            <div className="admin-record-list">
              {links.map((link, index) => (
                <article className="admin-record" key={`${link.url}-${index}`}>
                  <div className="admin-record-content">
                    <h3>{link.label}</h3>
                    <p className="admin-record-meta">{link.url}</p>
                  </div>
                  <div className="admin-record-actions">
                    {confirmingDeleteIndex === index ? (
                      <>
                        <span className="admin-delete-prompt">
                          Remove this link?
                        </span>
                        <button
                          className="admin-text-button admin-text-danger"
                          type="button"
                          onClick={() => deleteLink(index)}
                        >
                          Confirm remove
                        </button>
                        <button
                          className="admin-text-button"
                          type="button"
                          onClick={() => setConfirmingDeleteIndex(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="admin-text-button"
                          type="button"
                          onClick={() => startEdit(index)}
                          disabled={isFormOpen}
                        >
                          Edit
                        </button>
                        <button
                          className="admin-text-button admin-text-danger"
                          type="button"
                          onClick={() => setConfirmingDeleteIndex(index)}
                          disabled={isFormOpen}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">
              <h3>No social links added</h3>
              <p>Add a link only when you have a public profile or website to share.</p>
            </div>
          )}

          <div className="admin-form-actions admin-social-save">
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={handleSaveSettings}
              disabled={!isDirty || isSaving || isFormOpen}
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
