import { getSupabaseClient } from "../lib/supabaseClient.js";
import { collectionDefinitions } from "../admin/adminResources.js";
import { validateSocialLinks } from "../utils/socialLinks.js";
import { isLocalDataMode } from "./dataProvider.js";
import {
  createLocalPortfolioRecord,
  deleteLocalPortfolioRecord,
  fetchLocalAdminProfile,
  fetchLocalCollection,
  fetchLocalSocialSettings,
  saveLocalAdminProfile,
  saveLocalSocialSettings,
  updateLocalPortfolioRecord,
} from "./localPortfolioStore.js";

const profileColumns =
  "id, full_name, professional_title, address, email, phone, about, profile_image_path, cv_path, is_published, created_at";
const pendingCollections = new Map();

function assertQuerySuccess(result, label) {
  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }

  return result.data;
}

async function getPrimaryProfile(client) {
  const result = await client
    .from("profiles")
    .select(profileColumns)
    .order("is_published", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return assertQuerySuccess(result, "Could not load the profile");
}

async function getProfileId(client) {
  const profile = await getPrimaryProfile(client);

  if (!profile) {
    throw new Error("Create a profile before managing portfolio entries.");
  }

  return profile.id;
}

function assertCollection(table) {
  if (!Object.prototype.hasOwnProperty.call(collectionDefinitions, table)) {
    throw new Error(`Unsupported portfolio collection: ${table}`);
  }
}

async function loadCollection(table) {
  assertCollection(table);
  const client = getSupabaseClient();
  const profileId = await getProfileId(client);
  const result = await client
    .from(table)
    .select("*")
    .eq("profile_id", profileId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return assertQuerySuccess(result, `Could not load ${table}`);
}

export async function fetchAdminProfile() {
  if (isLocalDataMode()) {
    return fetchLocalAdminProfile();
  }

  const client = getSupabaseClient();
  return getPrimaryProfile(client);
}

export async function saveAdminProfile(profileId, values) {
  if (isLocalDataMode()) {
    return saveLocalAdminProfile(profileId, values);
  }

  const client = getSupabaseClient();
  const query = profileId
    ? client.from("profiles").update(values).eq("id", profileId)
    : client.from("profiles").insert(values);
  const result = await query.select(profileColumns).single();

  return assertQuerySuccess(result, "Could not save the profile");
}

export function fetchAdminCollection(table) {
  assertCollection(table);

  if (isLocalDataMode()) {
    return Promise.resolve(fetchLocalCollection(table));
  }

  if (!pendingCollections.has(table)) {
    pendingCollections.set(
      table,
      loadCollection(table).finally(() => pendingCollections.delete(table)),
    );
  }

  return pendingCollections.get(table);
}

export async function createPortfolioRecord(table, values) {
  assertCollection(table);
  if (isLocalDataMode()) {
    return createLocalPortfolioRecord(table, values);
  }

  const client = getSupabaseClient();
  const profileId = await getProfileId(client);
  const result = await client
    .from(table)
    .insert({ ...values, profile_id: profileId })
    .select("*")
    .single();

  return assertQuerySuccess(result, `Could not create ${table} entry`);
}

export async function updatePortfolioRecord(table, recordId, values) {
  assertCollection(table);
  if (isLocalDataMode()) {
    return updateLocalPortfolioRecord(table, recordId, values);
  }

  const client = getSupabaseClient();
  const profileId = await getProfileId(client);
  const result = await client
    .from(table)
    .update(values)
    .eq("id", recordId)
    .eq("profile_id", profileId)
    .select("*")
    .single();

  return assertQuerySuccess(result, `Could not update ${table} entry`);
}

export async function deletePortfolioRecord(table, recordId) {
  assertCollection(table);
  if (isLocalDataMode()) {
    return deleteLocalPortfolioRecord(table, recordId);
  }

  const client = getSupabaseClient();
  const profileId = await getProfileId(client);
  const result = await client
    .from(table)
    .delete()
    .eq("id", recordId)
    .eq("profile_id", profileId)
    .select("id")
    .single();

  return assertQuerySuccess(result, `Could not delete ${table} entry`);
}

export async function fetchAdminSocialSettings() {
  if (isLocalDataMode()) {
    return fetchLocalSocialSettings();
  }

  const client = getSupabaseClient();
  const result = await client
    .from("settings")
    .select("setting_value, is_public")
    .eq("setting_key", "social_links")
    .maybeSingle();
  const setting = assertQuerySuccess(result, "Could not load social links");

  if (!setting) {
    return { links: [], isPublic: false };
  }

  return {
    links: validateSocialLinks(setting.setting_value),
    isPublic: setting.is_public,
  };
}

export async function saveAdminSocialSettings(links, isPublic) {
  if (isLocalDataMode()) {
    return saveLocalSocialSettings(links, isPublic);
  }

  const client = getSupabaseClient();
  const validatedLinks = validateSocialLinks(links);
  const result = await client
    .from("settings")
    .upsert(
      {
        setting_key: "social_links",
        setting_value: validatedLinks,
        is_public: isPublic,
      },
      { onConflict: "setting_key" },
    )
    .select("setting_value, is_public")
    .single();

  return assertQuerySuccess(result, "Could not save social links");
}
