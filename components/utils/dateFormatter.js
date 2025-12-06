/**
 * Formats a date string consistently for both server and client
 * to avoid hydration mismatches
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    // Use a consistent format that works on both server and client
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (error) {
    return 'Invalid Date';
  }
}

/**
 * Formats a date with a more readable format (e.g., "Jan 15, 2024")
 * Only use this if you're sure it won't cause hydration issues
 */
export function formatDateReadable(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    return 'Invalid Date';
  }
}

