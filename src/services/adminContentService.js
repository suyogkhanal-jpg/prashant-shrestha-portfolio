import { collectionDefinitions } from "../admin/adminResources.js";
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

function assertCollection(table) {
  if (!Object.prototype.hasOwnProperty.call(collectionDefinitions, table)) {
    throw new Error(`Unsupported portfolio collection: ${table}`);
  }
}

export async function fetchAdminProfile() {
  return fetchLocalAdminProfile();
}

export async function saveAdminProfile(profileId, values) {
  return saveLocalAdminProfile(profileId, values);
}

export function fetchAdminCollection(table) {
  assertCollection(table);
  return Promise.resolve(fetchLocalCollection(table));
}

export async function createPortfolioRecord(table, values) {
  assertCollection(table);
  return createLocalPortfolioRecord(table, values);
}

export async function updatePortfolioRecord(table, recordId, values) {
  assertCollection(table);
  return updateLocalPortfolioRecord(table, recordId, values);
}

export async function deletePortfolioRecord(table, recordId) {
  assertCollection(table);
  return deleteLocalPortfolioRecord(table, recordId);
}

export async function fetchAdminSocialSettings() {
  return fetchLocalSocialSettings();
}

export async function saveAdminSocialSettings(links, isPublic) {
  return saveLocalSocialSettings(links, isPublic);
}
