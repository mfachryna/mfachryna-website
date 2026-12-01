import { RESUME_URL } from '$env/static/private';
import { prisma } from '$lib/server/prisma';

export async function load() {
    try {
        const [settings, languages] = await Promise.all([
            prisma.setting.findMany().catch(() => []),
            prisma.language.findMany({
                where: { isEnabled: true },
                orderBy: { order: 'asc' }
            }).catch(() => [])
        ]);

        const settingsMap: Record<string, string> = {};
        for (const s of settings) {
            settingsMap[s.key] = s.value;
        }

        const dynamicResumeUrl = settingsMap.resume_url || RESUME_URL || null;

        return {
            resumeUrl: dynamicResumeUrl,
            siteSettings: settingsMap,
            activeLanguages: languages.length > 0 ? languages : [
                { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', direction: 'ltr', isEnabled: true, isDefault: true },
                { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', direction: 'ltr', isEnabled: true, isDefault: false },
                { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', direction: 'ltr', isEnabled: true, isDefault: false },
                { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl', isEnabled: true, isDefault: false }
            ]
        };
    } catch (e) {
        return {
            resumeUrl: RESUME_URL || null,
            siteSettings: {},
            activeLanguages: [
                { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', direction: 'ltr', isEnabled: true, isDefault: true },
                { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', direction: 'ltr', isEnabled: true, isDefault: false }
            ]
        };
    }
}