// Names every localStorage key the admin uses in one place, because separate files read and write the same ones

export const localStorageKeys = {
  viewScale: "cms-view-scale",
  fieldDocumentTransition: "field-document-transition",
  cmsPreview: "cms-preview",
  cmsField: "cms-field",
} as const;
