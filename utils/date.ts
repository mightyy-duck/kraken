// Helper to generate a human-readable timestamp (YYYY-MM-DD_HH-mm-ss)
export const getTimestamp = () => {
  return new Date()
    .toISOString()
    .replace("T", "_")
    .replace(/:/g, "-")
    .split(".")[0];
};
