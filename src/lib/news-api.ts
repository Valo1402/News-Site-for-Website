export interface NewsArticle {
    id?: string;
    title: string;
    slug: string;
    description: string;
    content: string;
    category: string;
    read_time: string;
    date: string;
}

/**
 * Webhook URL for fetching news articles from n8n.
 * Falls back to a hardcoded URL if the environment variable is not set.
 */
const N8N_NEWS_WEBHOOK = import.meta.env.VITE_N8N_NEWS_WEBHOOK_URL || 'https://n8n-fm.fmc.berlin/webhook/meinewebseite/news';

export async function fetchAllNews(): Promise<NewsArticle[]> {
    if (!N8N_NEWS_WEBHOOK) {
        console.warn('News Webhook URL is missing');
        return [];
    }

    try {
        const response = await fetch(N8N_NEWS_WEBHOOK);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const rawResponse = await response.json();

        // Normalize to array (handles single objects and various n8n formats)
        let rawItems = [];
        if (Array.isArray(rawResponse)) {
            rawItems = rawResponse;
        } else if (rawResponse && typeof rawResponse === 'object') {
            rawItems = rawResponse.data && Array.isArray(rawResponse.data) ? rawResponse.data : [rawResponse];
        }

        // Unwrap n8n "json" property if it exists and map to NewsArticle interface
        return rawItems
            .map((item: any) => item.json || item)
            .filter((item: any) => item && (item.title || item.Title || item.slug || item.Slug))
            .map((item: any, index: number) => {
                const title = item.title || item.Title || 'Unbenannter Artikel';
                const slug = item.slug || item.Slug || `artikel-${index}`;
                return {
                    id: String(item.id || slug),
                    title: title,
                    slug: slug,
                    description: item.description || item.Description || '',
                    content: item.content || item.Content || '',
                    category: item.category || item.Category || 'Allgemein',
                    read_time: item.read_time || item.Read_time || '5 Min.',
                    date: item.date || item.Date || new Date().toISOString().split('T')[0],
                };
            });
    } catch (error) {
        console.error('Error fetching news articles:', error);
        return [];
    }
}

export async function fetchNewsBySlug(slug: string): Promise<NewsArticle | null> {
    const allNews = await fetchAllNews();
    return allNews.find(article => article.slug === slug) || null;
}
