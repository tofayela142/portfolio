import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function formatCategory(category: string): string {
  if (category.startsWith("custom:")) {
    return category.slice(7);
  }
  // Capitalize first letter of predefined categories
  return category.charAt(0).toUpperCase() + category.slice(1);
}