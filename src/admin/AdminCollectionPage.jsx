import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { collectionDefinitions } from "./adminResources.js";
import AdminField, {
  getFormValues,
  serializeFormValues,
} from "./AdminFormFields.jsx";
import useAdminCollection from "../hooks/useAdminCollection.js";
import {
  createPortfolioRecord,
  deletePortfolioRecord,
  updatePortfolioRecord,
} from "../services/adminContentService.js";
import { isLocalDataMode } from "../services/dataProvider.js";

export default function AdminCollectionPage({ table }) {
  const definition = collectionDefinitions[table];
  const fields = definition
    ? definition.fields.filter(
        (field) => field.type !== "image" || isLocalDataMode(),
      )
    : [];
  const { records, error, isLoading, retry } = useAdminCollection(table);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);

  if (!definition) {
    return (
      <div className="admin-data-error" role="alert">
        <p>Unknown portfolio section: {table}</p>
      </div>
    );
  }

  function startCreate() {
    setEditingRecord({});
    setFormValues(getFormValues(fields));
    setFormError("");
    setActionError("");
    setSuccess("");
  }

  function startEdit(record) {
    setEditingRecord(record);
    setFormValues(getFormValues(fields, record));
    setFormError("");
    setActionError("");
    setSuccess("");
  }

  function cancelEdit() {
    setEditingRecord(null);
    setFormValues({});
    setFormError("");
  }

  function updateFormValue(name, value) {
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const values = serializeFormValues(fields, formValues);
      if (editingRecord.id) {
        await updatePortfolioRecord(table, editingRecord.id, values);
      } else {
        await createPortfolioRecord(table, values);
      }

      setSuccess(`${definition.title} entry saved.`);
      cancelEdit();
      retry();
    } catch (saveError) {
      setFormError(
        saveError instanceof Error
          ? saveError.message
          : `Could not save ${definition.title.toLowerCase()} entry.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(recordId) {
    setActionError("");
    setSuccess("");
    setDeletingId(recordId);

    try {
      await deletePortfolioRecord(table, recordId);
      setSuccess(`${definition.title} entry deleted.`);
      setConfirmingDeleteId(null);
      if (editingRecord?.id === recordId) {
        cancelEdit();
      }
      retry();
    } catch (deleteError) {
      setActionError(
        deleteError instanceof Error
          ? deleteError.message
          : `Could not delete ${definition.title.toLowerCase()} entry.`,
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="admin-content-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Portfolio content</p>
          <h2>{definition.title}</h2>
          <p>{definition.description}</p>
        </div>
        <button
          className="admin-button admin-button-primary"
          type="button"
          onClick={startCreate}
          disabled={Boolean(editingRecord)}
        >
          <Plus size={16} aria-hidden="true" />
          Add entry
        </button>
      </div>

      {success && (
        <p className="admin-success" role="status">
          {success}
        </p>
      )}
      {actionError && (
        <p className="admin-alert" role="alert">
          {actionError}
        </p>
      )}
      {error && (
        <div className="admin-data-error" role="alert">
          <p>{error}</p>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={retry}
          >
            Retry
          </button>
        </div>
      )}

      {editingRecord && (
        <form className="admin-edit-form" onSubmit={handleSubmit}>
          <div className="admin-form-heading">
            <h3>{editingRecord.id ? "Edit entry" : "Add entry"}</h3>
            <button
              className="admin-text-button"
              type="button"
              onClick={cancelEdit}
              disabled={isSaving}
            >
              Cancel
            </button>
          </div>
          <div className="admin-form-grid">
            {fields.map((field) => (
              <AdminField
                definition={field}
                formId={table}
                key={field.name}
                value={formValues[field.name]}
                onChange={updateFormValue}
              />
            ))}
          </div>
          {formError && (
            <p className="admin-alert" role="alert">
              {formError}
            </p>
          )}
          <div className="admin-form-actions">
            <button
              className="admin-button admin-button-primary"
              type="submit"
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : "Save entry"}
            </button>
            <button
              className="admin-button admin-button-secondary"
              type="button"
              onClick={cancelEdit}
              disabled={isSaving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="admin-inline-status" aria-live="polite" aria-busy="true">
          Loading {definition.title.toLowerCase()}…
        </p>
      ) : records.length > 0 ? (
        <div className="admin-record-list">
          {records.map((record) => (
            <article className="admin-record" key={record.id}>
              <div className="admin-record-content">
                <div className="admin-record-title">
                  <h3>{record[definition.displayField]}</h3>
                  <span
                    className={`admin-record-status${record.is_published ? " is-published" : ""}`}
                  >
                    {record.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                {definition.secondaryFields.map((field) => {
                  const value = record[field];
                  const displayValue = Array.isArray(value)
                    ? value.join(", ")
                    : value;

                  return displayValue ? (
                    <p className="admin-record-meta" key={field}>
                      {displayValue}
                    </p>
                  ) : null;
                })}
              </div>
              <div className="admin-record-actions">
                {confirmingDeleteId === record.id ? (
                  <>
                    <span className="admin-delete-prompt">
                      Delete this entry?
                    </span>
                    <button
                      className="admin-text-button admin-text-danger"
                      type="button"
                      onClick={() => handleDelete(record.id)}
                      disabled={deletingId === record.id}
                    >
                      {deletingId === record.id ? "Deleting…" : "Confirm delete"}
                    </button>
                    <button
                      className="admin-text-button"
                      type="button"
                      onClick={() => setConfirmingDeleteId(null)}
                      disabled={deletingId === record.id}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="admin-text-button"
                      type="button"
                      onClick={() => startEdit(record)}
                      disabled={Boolean(editingRecord)}
                    >
                      Edit
                    </button>
                    <button
                      className="admin-text-button admin-text-danger"
                      type="button"
                      onClick={() => setConfirmingDeleteId(record.id)}
                      disabled={Boolean(editingRecord)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        !error && (
          <div className="admin-empty-state">
            <h3>No {definition.title.toLowerCase()} entries yet</h3>
            <p>Add a verified entry when you are ready. New records remain
              unpublished until you choose to publish them.</p>
          </div>
        )
      )}
    </section>
  );
}
