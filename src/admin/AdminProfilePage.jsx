import { useEffect, useState } from "react";
import AdminField, {
  getFormValues,
  serializeFormValues,
} from "./AdminFormFields.jsx";
import { profileFields } from "./adminResources.js";
import {
  fetchAdminProfile,
  saveAdminProfile,
} from "../services/adminContentService.js";
import { isLocalDataMode } from "../services/dataProvider.js";
import { readLocalFileAsDataUrl } from "../utils/localFile.js";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState(null);
  const [formValues, setFormValues] = useState(() =>
    getFormValues(profileFields),
  );
  const [mediaValues, setMediaValues] = useState({
    profile_image_path: "",
    cv_path: "",
  });
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError("");

    fetchAdminProfile()
      .then((data) => {
        if (isActive) {
          setProfile(data);
          setFormValues(getFormValues(profileFields, data));
          setMediaValues({
            profile_image_path: data?.profile_image_path || "",
            cv_path: data?.cv_path || "",
          });
        }
      })
      .catch((loadError) => {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the profile.",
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

  function updateFormValue(name, value) {
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  async function handleMediaSelection(name, file) {
    setFormError("");
    try {
      const isPhoto = name === "profile_image_path";
      const dataUrl = await readLocalFileAsDataUrl(
        file,
        isPhoto
          ? ["image/jpeg", "image/png", "image/webp"]
          : ["application/pdf"],
        isPhoto ? "profile photo" : "CV PDF",
      );
      if (dataUrl) {
        setMediaValues((current) => ({ ...current, [name]: dataUrl }));
      }
    } catch (mediaError) {
      setFormError(
        mediaError instanceof Error
          ? mediaError.message
          : "Could not read the selected file.",
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const values = serializeFormValues(profileFields, formValues);
      if (isLocalDataMode()) {
        Object.assign(values, mediaValues);
      }
      const savedProfile = await saveAdminProfile(profile?.id, values);
      setProfile(savedProfile);
      setFormValues(getFormValues(profileFields, savedProfile));
      setMediaValues({
        profile_image_path: savedProfile.profile_image_path || "",
        cv_path: savedProfile.cv_path || "",
      });
      setSuccess("Profile saved.");
    } catch (saveError) {
      setFormError(
        saveError instanceof Error ? saveError.message : "Could not save profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="admin-content-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Portfolio content</p>
          <h2>Personal profile</h2>
          <p>
            Update the public profile, About Me content, and contact details.
            Local demo mode also supports a profile photo and CV PDF.
          </p>
        </div>
      </div>

      {success && (
        <p className="admin-success" role="status">
          {success}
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

      {isLoading ? (
        <p className="admin-inline-status" aria-live="polite" aria-busy="true">
          Loading profile…
        </p>
      ) : !error ? (
        <form className="admin-edit-form" onSubmit={handleSubmit}>
          <div className="admin-form-heading">
            <h3>{profile ? "Edit profile" : "Create profile"}</h3>
          </div>
          {!profile && (
            <p className="admin-form-note">
              No profile record exists yet. The public portfolio requires a
              published profile before it can display portfolio content.
            </p>
          )}
          <div className="admin-form-grid">
            {profileFields.map((field) => (
              <AdminField
                definition={field}
                formId="profile"
                key={field.name}
                value={formValues[field.name]}
                onChange={updateFormValue}
              />
            ))}
          </div>
          {isLocalDataMode() && (
            <div className="admin-local-media-grid">
              <div className="admin-form-field">
                <label htmlFor="profile-photo">Profile photo</label>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    void handleMediaSelection(
                      "profile_image_path",
                      event.target.files?.[0],
                    );
                    event.target.value = "";
                  }}
                />
                <small>JPEG, PNG, or WebP up to 512 KB.</small>
                {mediaValues.profile_image_path && (
                  <div className="admin-local-image-preview">
                    <img
                      src={mediaValues.profile_image_path}
                      alt="Current profile preview"
                    />
                    <button
                      className="admin-text-button admin-text-danger"
                      type="button"
                      onClick={() =>
                        setMediaValues((current) => ({
                          ...current,
                          profile_image_path: "",
                        }))
                      }
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>
              <div className="admin-form-field">
                <label htmlFor="profile-cv">CV (PDF)</label>
                <input
                  id="profile-cv"
                  type="file"
                  accept="application/pdf"
                  onChange={(event) => {
                    void handleMediaSelection("cv_path", event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <small>PDF up to 512 KB.</small>
                {mediaValues.cv_path && (
                  <div className="admin-media-actions">
                    <a
                      className="admin-link"
                      href={mediaValues.cv_path}
                      download="prashant-shrestha-cv.pdf"
                    >
                      Download current CV
                    </a>
                    <button
                      className="admin-text-button admin-text-danger"
                      type="button"
                      onClick={() =>
                        setMediaValues((current) => ({ ...current, cv_path: "" }))
                      }
                    >
                      Remove CV
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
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
              {isSaving ? "Saving…" : "Save profile"}
            </button>
          </div>
          <p className="admin-form-note">
            Publishing profile changes makes them visible on the public
            portfolio.
          </p>
        </form>
      ) : null}
    </section>
  );
}
