
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')   // Remove all non-word chars
    .replace(/\-\-+/g, '-')      // Replace multiple - with single -
    .replace(/^-+/, '')          // Trim - from start of text
    .replace(/-+$/, '');         // Trim - from end of text
}

export function unslugify(slug: string) {
    const words = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1));
    
    // A simple map to handle specific acronyms or names that get mangled.
    const exceptions: Record<string, string> = {
      'Dall·e': 'DALL·E',
      'Copy.ai': 'Copy.ai',
      'Predis.ai': 'Predis.ai',
      'Adcreative.ai': 'AdCreative.ai',
      'Truewind': 'Truewind',
      'Remove.bg': 'Remove.bg',
      'Cleanup.pictures': 'Cleanup.pictures',
      'Play.ht': 'Play.ht',
      'Murf.ai': 'Murf.ai',
      'Otter.ai': 'Otter.ai',
      'Steve.ai': 'Steve.AI',
      'Kaedim': 'Kaedim',
      'Luma ai': 'Luma AI',
      'Motion': 'Motion',
      'Clickup': 'ClickUp',
      'Vue.ai': 'Vue.ai',
      'Ai2sql': 'AI2sql',
      'Text2sql.ai': 'Text2SQL.AI',
      'Ai Website Architect': 'AI Website Architect',
    };

    const titleCased = words.join(' ');

    return exceptions[titleCased] || titleCased;
}
