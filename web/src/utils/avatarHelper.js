/**
 * HealthSpan Elder Avatar & Gender Helper
 * Provides photorealistic, culturally respectful senior profile avatars (Male / Female)
 * with robust auto-detection and fallback handling.
 */

export const MALE_AVATAR = '/elder_male_avatar.jpg';
export const FEMALE_AVATAR = '/elder_female_avatar.jpg';

export const MALE_FALLBACK = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&auto=format&fit=crop&q=80';
export const FEMALE_FALLBACK = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&auto=format&fit=crop&q=80';

/**
 * Detect or resolve elder gender from explicit field, name, or email
 */
export function getElderGender(gender, name = '', email = '') {
  if (gender) {
    const g = String(gender).trim().toLowerCase();
    if (g === 'male' || g === 'm' || g === 'he' || g === 'man' || g === 'thatha' || g === 'grandfather') return 'Male';
    if (g === 'female' || g === 'f' || g === 'she' || g === 'woman' || g === 'paati' || g === 'grandmother') return 'Female';
  }

  const combined = `${name} ${email}`.toLowerCase();

  // Known Female names/keywords
  const femaleKeywords = [
    'shanthi', 'lakshmi', 'radha', 'sita', 'kamala', 'meena', 'ammal', 'devi', 
    'priya', 'anita', 'geetha', 'vimala', 'paati', 'amma', 'mother', 'grandma', 
    'mrs', 'ms', 'sarada', 'bhavani', 'kavitha', 'uma', 'savithri', 'parvathi'
  ];

  for (const f of femaleKeywords) {
    if (combined.includes(f)) return 'Female';
  }

  // Known Male names/keywords
  const maleKeywords = [
    'deepan', 'ramesh', 'suresh', 'rajesh', 'kumar', 'krishna', 'ganesh', 'murugan', 
    'venkat', 'sundar', 'prakash', 'mohan', 'vijay', 'anand', 'shankar', 'thatha', 
    'appa', 'father', 'grandpa', 'mr', 'gokul', 'raman', 'subramanian', 'narayan'
  ];

  for (const m of maleKeywords) {
    if (combined.includes(m)) return 'Male';
  }

  return 'Male';
}

/**
 * Get the proper avatar image URL for an elder based on gender/name/email
 */
export function getElderAvatar(gender, name = '', email = '') {
  const resolvedGender = getElderGender(gender, name, email);
  return resolvedGender === 'Female' ? FEMALE_AVATAR : MALE_AVATAR;
}

/**
 * Get the online fallback URL if local image fails to load
 */
export function getElderFallback(gender, name = '', email = '') {
  const resolvedGender = getElderGender(gender, name, email);
  return resolvedGender === 'Female' ? FEMALE_FALLBACK : MALE_FALLBACK;
}
