import { useState } from "react";
import { isLocalDataMode } from "../services/dataProvider.js";
import { readLocalFileAsDataUrl } from "../utils/localFile.js";

export function getFormValues(fields, record) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record?.[field.name] ?? field.defaultValue ?? "";

      if (field.type === "list") {
        return [
          field.name,
          Array.isArray(value) ? value.join("\n") : String(value),
        ];
      }

      if (field.type === "checkbox") {
        return [field.name, Boolean(value)];
      }

      if (field.type === "image") {
        return [field.name, value || ""];
      }

      return [field.name, value];
    }),
  );
}

export function serializeFormValues(fields, values) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = values[field.name];

      if (field.type === "checkbox") {
        return [field.name, Boolean(value)];
      }

      if (field.type === "image") {
        return [field.name, value || null];
      }

      if (field.type === "list") {
        return [
          field.name,
          value
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean),
        ];
      }

      if (field.type === "number") {
        const number = Number(value);
        if (!Number.isFinite(number)) {
          throw new Error(`${field.label} must be a valid number.`);
        }
        return [field.name, number];
      }

      const text = String(value ?? "").trim();
      if (field.required && !text) {
        throw new Error(`${field.label} is required.`);
      }

      if (!text && ["date", "url"].includes(field.type)) {
        return [field.name, null];
      }

      return [field.name, text];
    }),
  );
}

export default function AdminField({ definition, value, onChange, formId }) {
  const [fileError, setFileError] = useState("");
  const fieldId = `${formId}-${definition.name}`;

  if (definition.type === "image") {
    if (!isLocalDataMode()) {
      return (
        <p className="admin-form-note">
          Project image uploads are available in local demo mode. Supabase
          Storage uploads can be connected when backend media management is
          configured.
        </p>
      );
    }

    return (
      <div className="admin-form-field admin-local-image-field">
        <label htmlFor={fieldId}>{definition.label}</label>
        <input
          id={fieldId}
          name={definition.name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (event) => {
            setFileError("");
            try {
              const file = event.target.files?.[0];
              const dataUrl = await readLocalFileAsDataUrl(
                file,
                ["image/jpeg", "image/png", "image/webp"],
                "project image",
              );
              if (dataUrl) {
                onChange(definition.name, dataUrl);
              }
            } catch (error) {
              setFileError(
                error instanceof Error ? error.message : "Could not read image.",
              );
            }
            event.target.value = "";
          }}
        />
        {value && (
          <div className="admin-local-image-preview">
            <img src={value} alt="Project preview" />
            <button
              className="admin-text-button admin-text-danger"
              type="button"
              onClick={() => onChange(definition.name, "")}
            >
              Remove image
            </button>
          </div>
        )}
        {definition.help && <small>{definition.help}</small>}
        {fileError && (
          <small className="admin-file-error" role="alert">
            {fileError}
          </small>
        )}
      </div>
    );
  }

  if (definition.type === "checkbox") {
    return (
      <label className="admin-checkbox-field" htmlFor={fieldId}>
        <input
          id={fieldId}
          name={definition.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(definition.name, event.target.checked)}
        />
        <span>
          <strong>{definition.label}</strong>
          {definition.help && <small>{definition.help}</small>}
        </span>
      </label>
    );
  }

  let input;
  if (definition.type === "textarea" || definition.type === "list") {
    input = (
      <textarea
        id={fieldId}
        name={definition.name}
        rows={definition.type === "list" ? 4 : 5}
        value={value}
        required={definition.required}
        onChange={(event) => onChange(definition.name, event.target.value)}
      />
    );
  } else if (definition.type === "select") {
    input = (
      <select
        id={fieldId}
        name={definition.name}
        value={value}
        required={definition.required}
        onChange={(event) => onChange(definition.name, event.target.value)}
      >
        {definition.options.map(([optionValue, label]) => (
          <option value={optionValue} key={optionValue}>
            {label}
          </option>
        ))}
      </select>
    );
  } else {
    input = (
      <input
        id={fieldId}
        name={definition.name}
        type={definition.type}
        min={definition.min}
        value={value}
        required={definition.required}
        onChange={(event) => onChange(definition.name, event.target.value)}
      />
    );
  }

  return (
    <div className="admin-form-field">
      <label htmlFor={fieldId}>{definition.label}</label>
      {input}
      {definition.help && <small>{definition.help}</small>}
    </div>
  );
}
