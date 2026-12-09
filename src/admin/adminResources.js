const publishField = {
  name: "is_published",
  label: "Publish this entry",
  type: "checkbox",
  defaultValue: false,
};

const orderField = {
  name: "sort_order",
  label: "Display order",
  type: "number",
  min: 0,
  defaultValue: 0,
  help: "Lower numbers appear first.",
};

export const collectionDefinitions = {
  experience: {
    title: "Experience",
    description:
      "Manage employment entries. Leave responsibilities and achievements empty unless verified details are available.",
    displayField: "position",
    secondaryFields: ["organization", "duration"],
    fields: [
      { name: "position", label: "Position", type: "text", required: true },
      {
        name: "organization",
        label: "Organization",
        type: "text",
        required: true,
      },
      { name: "duration", label: "Duration", type: "text", required: true },
      {
        name: "responsibilities",
        label: "Responsibilities",
        type: "list",
        help: "One item per line. Leave empty if none were provided.",
      },
      {
        name: "achievements",
        label: "Achievements",
        type: "list",
        help: "One item per line. Leave empty if none were provided.",
      },
      {
        name: "is_current",
        label: "Current role",
        type: "checkbox",
        defaultValue: false,
      },
      orderField,
      publishField,
    ],
  },
  skills: {
    title: "Skills",
    description:
      "Manage skills and categories. Replace or delete clearly labeled sample entries.",
    displayField: "name",
    secondaryFields: ["category"],
    fields: [
      { name: "name", label: "Skill", type: "text", required: true },
      { name: "category", label: "Category", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      orderField,
      publishField,
    ],
  },
  projects: {
    title: "Projects",
    description:
      "Manage project details, links, and local demo images.",
    displayField: "title",
    secondaryFields: ["technologies"],
    fields: [
      { name: "title", label: "Project title", type: "text", required: true },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      {
        name: "technologies",
        label: "Technologies",
        type: "list",
        help: "Enter one technology per line.",
      },
      { name: "live_url", label: "Live project URL", type: "url" },
      { name: "github_url", label: "GitHub URL", type: "url" },
      {
        name: "image_path",
        label: "Project image",
        type: "image",
        help: "JPEG, PNG, or WebP up to 512 KB. Stored in this browser in local demo mode.",
      },
      {
        name: "is_featured",
        label: "Feature this project",
        type: "checkbox",
        defaultValue: false,
      },
      orderField,
      publishField,
    ],
  },
  education: {
    title: "Education",
    description:
      "Manage education details. The starter example is not a real qualification; replace or delete it.",
    displayField: "qualification",
    secondaryFields: ["institution", "field_of_study"],
    fields: [
      {
        name: "institution",
        label: "Institution",
        type: "text",
        required: true,
      },
      {
        name: "qualification",
        label: "Qualification",
        type: "text",
        required: true,
      },
      {
        name: "field_of_study",
        label: "Field of study",
        type: "text",
      },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      { name: "description", label: "Description", type: "textarea" },
      orderField,
      publishField,
    ],
  },
  certifications: {
    title: "Certifications & achievements",
    description:
      "Manage certifications, training, and achievements as distinct entry types.",
    displayField: "title",
    secondaryFields: ["kind", "issuer"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text" },
      {
        name: "kind",
        label: "Entry type",
        type: "select",
        required: true,
        defaultValue: "certification",
        options: [
          ["certification", "Certification"],
          ["training", "Training"],
          ["achievement", "Achievement"],
        ],
      },
      { name: "description", label: "Description", type: "textarea" },
      { name: "issued_on", label: "Date", type: "date" },
      {
        name: "credential_url",
        label: "Credential URL",
        type: "url",
      },
      orderField,
      publishField,
    ],
  },
};

export const profileFields = [
  { name: "full_name", label: "Full name", type: "text", required: true },
  {
    name: "professional_title",
    label: "Professional title",
    type: "text",
    required: true,
  },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "address", label: "Address", type: "text" },
  { name: "about", label: "About me", type: "textarea", required: true },
  {
    name: "is_published",
    label: "Publish this profile",
    type: "checkbox",
    defaultValue: false,
  },
];
