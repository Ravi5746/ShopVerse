export const validURLConvert = (name) => {
    if (!name || typeof name !== 'string') return 'no-name';

  return name
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[&,%\s]+/g, '-')      // Replace spaces, commas, and & with hyphen
    .replace(/-+/g, '-')           // Replace multiple hyphens with a single one
    .replace(/^-+|-+$/g, '');      // Remove leading/trailing hyphens
};
