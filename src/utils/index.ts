// ============================================
// Utility Functions
// ============================================
import dayjs from 'dayjs';

/** Generate a unique project ID (e.g., PRJ-20260720-A1B2) */
export function generateProjectId(): string {
    const date = dayjs().format('YYYYMMDD');
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PRJ-${date}-${random}`;
}

/** Format a date string for display */
export function formatDate(date: string | Date, format = 'MMM DD, YYYY'): string {
    return dayjs(date).format(format);
}

/** Format a date to relative time */
export function timeAgo(date: string | Date): string {
    const now = dayjs();
    const d = dayjs(date);
    const diffMinutes = now.diff(d, 'minute');
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = now.diff(d, 'hour');
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = now.diff(d, 'day');
    if (diffDays < 30) return `${diffDays}d ago`;
    return formatDate(date);
}

/** Truncate text with ellipsis */
export function truncate(text: string, maxLength: number): string {
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

/** Capitalize first letter */
export function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Generate a random color from a predefined palette */
export function getAvatarColor(name: string): string {
    const colors = ['#1677ff', '#722ed1', '#52c41a', '#fa8c16', '#eb2f96', '#13c2c2'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
}

/** Get initials from a name */
export function getInitials(name: string): string {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

/** Format file size */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/** Download a blob as a file */
export function downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}

/** Sleep utility for delays */
export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
