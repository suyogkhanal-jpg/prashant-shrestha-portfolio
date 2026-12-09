import { validateSocialLinks } from "../utils/socialLinks.js";

const STORAGE_KEY = "prashant-portfolio-data-v1";
const CHANGE_EVENT = "portfolio:data-changed";
const profileId = "local-profile";

function createSeedData() {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      id: profileId,
      full_name: "Prashant Shrestha",
      professional_title: "Computer Instructor",
      address: "Thankot, Chandragiri-4, Kathmandu, Nepal",
      email: "prastha854@gmail.com",
      phone: "9818851463",
      about:
        "I am a dedicated and enthusiastic Computer Teacher with a background in Computer Science. I am passionate about teaching technology, developing students' digital skills, and creating an engaging learning environment. I believe in practical, student-centered learning that encourages curiosity, creativity, and problem-solving.",
      profile_image_path: "",
      cv_path: "",
      is_published: true,
      created_at: now,
    },
    experience: [
      {
        id: "local-experience",
        profile_id: profileId,
        position: "Computer Instructor",
        organization: "Janapath Secondary School",
        duration: "2 Years",
        responsibilities: [],
        achievements: [],
        is_current: true,
        sort_order: 0,
        is_published: true,
        created_at: now,
      },
    ],
    skills: [
      {
        id: "sample-skill",
        profile_id: profileId,
        name: "Sample skill — replace with your own",
        category: "Demo content",
        description:
          "This is an example entry for testing. Replace it with a verified skill.",
        sort_order: 0,
        is_published: true,
        created_at: now,
      },
    ],
    projects: [
      {
        id: "sample-project",
        profile_id: profileId,
        title: "Sample project — replace with a real project",
        description:
          "Demonstration content only. Add a real project and details from the admin dashboard.",
        technologies: ["Example technology"],
        image_path: "",
        image_url: "",
        live_url: null,
        github_url: null,
        is_featured: false,
        sort_order: 0,
        is_published: true,
        created_at: now,
      },
    ],
    education: [
      {
        id: "sample-education",
        profile_id: profileId,
        institution: "Sample institution — replace with verified details",
        qualification: "Example record (not a real qualification)",
        field_of_study: "",
        start_date: null,
        end_date: null,
        description:
          "Demo content only. Replace or delete this entry before using it as a real portfolio.",
        sort_order: 0,
        is_published: true,
        created_at: now,
      },
    ],
    certifications: [
      {
        id: "sample-certification",
        profile_id: profileId,
        title: "Sample record — replace with verified details",
        issuer: "Demo content",
        kind: "training",
        description:
          "Example only; this does not represent an actual certification or achievement.",
        issued_on: null,
        credential_url: null,
        sort_order: 0,
        is_published: true,
        created_at: now,
      },
    ],
    settings: { links: [], isPublic: false },
    messages: [],
  };
}

function validateData(data) {
  const collections = [
    "experience",
    "skills",
    "projects",
    "education",
    "certifications",
    "messages",
  ];

  if (
    !data ||
    data.version !== 1 ||
    !data.profile ||
    collections.some((name) => !Array.isArray(data[name])) ||
    !data.settings ||
    !Array.isArray(data.settings.links)
  ) {
    throw new Error(
      "Local portfolio data is invalid. Clear this site's local storage to restore the starter content.",
    );
  }
}

function emitChange() {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function subscribeToLocalPortfolioChanges(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function readLocalPortfolioData() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error(
      "Browser storage is unavailable. Enable local storage for this site and try again.",
    );
  }

  if (!serialized) {
    const seed = createSeedData();
    writeLocalPortfolioData(seed);
    return seed;
  }

  let data;
  try {
    data = JSON.parse(serialized);
  } catch {
    throw new Error(
      "Saved portfolio data could not be read. Clear this site's local storage to restore the starter content.",
    );
  }

  validateData(data);
  return data;
}

export function writeLocalPortfolioData(data) {
  validateData(data);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error(
      "Portfolio changes could not be saved to browser storage. Check available storage and try again.",
    );
  }

  emitChange();
  return data;
}

export async function fetchLocalPortfolio() {
  const data = readLocalPortfolioData();
  const publicRecords = (name) =>
    data[name]
      .filter((record) => record.is_published)
      .sort((left, right) => (left.sort_order ?? 0) - (right.sort_order ?? 0));

  return {
    profile: {
      ...data.profile,
      profileImageUrl: data.profile.profile_image_path || null,
      cvUrl: data.profile.cv_path || null,
    },
    experience: publicRecords("experience"),
    skills: publicRecords("skills"),
    projects: publicRecords("projects").map((project) => ({
      ...project,
      image_url: project.image_path || null,
    })),
    education: publicRecords("education"),
    certifications: publicRecords("certifications"),
    socialLinks: data.settings.isPublic ? data.settings.links : [],
  };
}

export function fetchLocalAdminProfile() {
  return { ...readLocalPortfolioData().profile };
}

export function saveLocalAdminProfile(profileIdValue, values) {
  const data = readLocalPortfolioData();
  const profile = {
    ...data.profile,
    ...values,
    id: profileIdValue || data.profile.id || profileId,
  };

  data.profile = profile;
  writeLocalPortfolioData(data);
  return { ...profile };
}

export function fetchLocalCollection(table) {
  return readLocalPortfolioData()[table].map((record) => ({ ...record }));
}

export function createLocalPortfolioRecord(table, values) {
  const data = readLocalPortfolioData();
  const record = {
    ...values,
    id: globalThis.crypto?.randomUUID?.() || `local-${Date.now()}`,
    profile_id: data.profile.id,
    created_at: new Date().toISOString(),
  };

  data[table].push(record);
  writeLocalPortfolioData(data);
  return { ...record };
}

export function updateLocalPortfolioRecord(table, recordId, values) {
  const data = readLocalPortfolioData();
  const index = data[table].findIndex((record) => record.id === recordId);

  if (index < 0) {
    throw new Error(`Could not find the ${table} entry to update.`);
  }

  data[table][index] = { ...data[table][index], ...values };
  writeLocalPortfolioData(data);
  return { ...data[table][index] };
}

export function deleteLocalPortfolioRecord(table, recordId) {
  const data = readLocalPortfolioData();
  const previousLength = data[table].length;
  data[table] = data[table].filter((record) => record.id !== recordId);

  if (data[table].length === previousLength) {
    throw new Error(`Could not find the ${table} entry to delete.`);
  }

  writeLocalPortfolioData(data);
  return { id: recordId };
}

export function fetchLocalSocialSettings() {
  const settings = readLocalPortfolioData().settings;
  return { links: validateSocialLinks(settings.links), isPublic: settings.isPublic };
}

export function saveLocalSocialSettings(links, isPublic) {
  const data = readLocalPortfolioData();
  data.settings = {
    links: validateSocialLinks(links),
    isPublic: Boolean(isPublic),
  };
  writeLocalPortfolioData(data);
  return {
    setting_value: data.settings.links,
    is_public: data.settings.isPublic,
  };
}

export function submitLocalMessage(values) {
  const data = readLocalPortfolioData();
  const message = {
    ...values,
    id: globalThis.crypto?.randomUUID?.() || `local-${Date.now()}`,
    status: "new",
    created_at: new Date().toISOString(),
  };

  data.messages.unshift(message);
  writeLocalPortfolioData(data);
  return { ...message };
}

export function fetchLocalMessages() {
  return readLocalPortfolioData().messages.map((message) => ({ ...message }));
}

export function updateLocalMessageStatus(messageId, status) {
  const data = readLocalPortfolioData();
  const message = data.messages.find((item) => item.id === messageId);
  if (!message) {
    throw new Error("Could not find the message to update.");
  }

  message.status = status;
  writeLocalPortfolioData(data);
  return { ...message };
}

export function updateLocalMessage(messageId, values) {
  const data = readLocalPortfolioData();
  const message = data.messages.find((item) => item.id === messageId);
  if (!message) {
    throw new Error("Could not find the message to update.");
  }

  Object.assign(message, values);
  writeLocalPortfolioData(data);
  return { ...message };
}

export function deleteLocalMessage(messageId) {
  const data = readLocalPortfolioData();
  const previousLength = data.messages.length;
  data.messages = data.messages.filter((message) => message.id !== messageId);

  if (data.messages.length === previousLength) {
    throw new Error("Could not find the message to delete.");
  }

  writeLocalPortfolioData(data);
}

export function fetchLocalAdminStats() {
  const data = readLocalPortfolioData();
  return {
    profiles: data.profile ? 1 : 0,
    experience: data.experience.length,
    skills: data.skills.length,
    projects: data.projects.length,
    education: data.education.length,
    certifications: data.certifications.length,
    messages: data.messages.length,
    newMessages: data.messages.filter((message) => message.status === "new")
      .length,
  };
}

export function resetLocalPortfolioData() {
  return writeLocalPortfolioData(createSeedData());
}
