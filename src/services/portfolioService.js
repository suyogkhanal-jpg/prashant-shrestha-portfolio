import { getSupabaseClient } from "../lib/supabaseClient.js";
import { isLocalDataMode } from "./dataProvider.js";
import { fetchLocalPortfolio } from "./localPortfolioStore.js";
import { validateSocialLinks } from "../utils/socialLinks.js";

const profileColumns =
  "id, full_name, professional_title, address, email, phone, about, profile_image_path, cv_path";

let pendingRequest;

function getQueryData(result, label) {
  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }

  return result.data;
}

async function getSignedUrl(client, bucket, path, label) {
  if (!path) {
    return null;
  }

  const result = await client.storage.from(bucket).createSignedUrl(path, 3600);

  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }

  return result.data.signedUrl;
}

async function loadPortfolio() {
  const client = getSupabaseClient();
  const profileResult = await client
    .from("profiles")
    .select(profileColumns)
    .eq("is_published", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  const profile = getQueryData(profileResult, "Could not load the published profile");

  if (!profile) {
    throw new Error(
      "No published profile was found. Apply supabase/schema.sql and publish the profile row.",
    );
  }

  const [
    experienceResult,
    skillsResult,
    projectsResult,
    educationResult,
    certificationsResult,
    settingsResult,
  ] = await Promise.all([
    client
      .from("experience")
      .select(
        "id, position, organization, duration, responsibilities, achievements, is_current, sort_order",
      )
      .eq("profile_id", profile.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("skills")
      .select("id, name, category, description, sort_order")
      .eq("profile_id", profile.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("projects")
      .select(
        "id, title, description, technologies, image_path, live_url, github_url, is_featured, sort_order",
      )
      .eq("profile_id", profile.id)
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true }),
    client
      .from("education")
      .select(
        "id, institution, qualification, field_of_study, start_date, end_date, description, sort_order",
      )
      .eq("profile_id", profile.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("certifications")
      .select("id, title, issuer, kind, description, issued_on, credential_url")
      .eq("profile_id", profile.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("settings")
      .select("setting_key, setting_value")
      .eq("is_public", true),
  ]);

  const experience = getQueryData(experienceResult, "Could not load experience");
  const skills = getQueryData(skillsResult, "Could not load skills");
  const projects = getQueryData(projectsResult, "Could not load projects");
  const education = getQueryData(educationResult, "Could not load education");
  const certifications = getQueryData(
    certificationsResult,
    "Could not load certifications and achievements",
  );
  const settings = getQueryData(settingsResult, "Could not load public settings");
  const socialLinks = validateSocialLinks(
    settings.find((item) => item.setting_key === "social_links")
      ?.setting_value ?? [],
  );

  const [profileImageUrl, cvUrl, projectsWithImages] =
    await Promise.all([
      getSignedUrl(
        client,
        "portfolio-assets",
        profile.profile_image_path,
        "Could not load profile photo",
      ),
      getSignedUrl(client, "portfolio-cv", profile.cv_path, "Could not load CV"),
      Promise.all(
        projects.map(async (project) => ({
          ...project,
          image_url: await getSignedUrl(
            client,
            "portfolio-assets",
            project.image_path,
            `Could not load image for project "${project.title}"`,
          ),
        })),
      ),
    ]);

  return {
    profile: { ...profile, profileImageUrl, cvUrl },
    experience,
    skills,
    projects: projectsWithImages,
    education,
    certifications,
    socialLinks,
  };
}

export function fetchPortfolio() {
  if (isLocalDataMode()) {
    return fetchLocalPortfolio();
  }

  if (!pendingRequest) {
    pendingRequest = loadPortfolio().finally(() => {
      pendingRequest = null;
    });
  }

  return pendingRequest;
}
