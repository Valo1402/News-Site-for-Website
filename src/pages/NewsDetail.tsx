import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowLeft, Clock } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchNewsBySlug, NewsArticle } from "@/lib/news-api";

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const NewsDetail = () => {
    const { slug } = useParams();
    const [article, setArticle] = useState<NewsArticle | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const data = await fetchNewsBySlug(slug!);
                setArticle(data);
            } catch (error) {
                console.error("Error fetching article:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (slug) fetchArticle();
    }, [slug]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="min-h-screen bg-background pt-32 pb-20">
                <div className="container mx-auto px-6 text-center">
                    <h1 className="text-2xl font-bold mb-4">Artikel nicht gefunden</h1>
                    <Link to="/news" className="text-primary hover:underline">Zurück zur Übersicht</Link>
                </div>
            </div>
        );
    }

    const formatContent = (content: string) => {
        if (!content) return "";

        // If content already contains common HTML tags, assume it's HTML but ensure gaps
        const hasHtml = /<[a-z][\s\S]*>/i.test(content);

        let formatted = content;

        if (!hasHtml) {
            // Basic Markdown to HTML conversion for AI-friendly input
            formatted = formatted
                // Headings
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^# (.*$)/gim, '<h2>$1</h2>')
                // Bold
                .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
                // Paragraphs (split by double newline)
                .split(/\n\s*\n/)
                .map(para => para.trim().startsWith('<h') ? para : `<p>${para}</p>`)
                .join('\n');
        }

        return formatted;
    };

    return (
        <div className="min-h-screen bg-background relative">
            <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none" />

            <Header />
            <main className="relative z-10 pt-32 pb-20">
                <div className="container mx-auto px-6 max-w-4xl">
                    <Link to="/news" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8">
                        <ArrowLeft className="w-4 h-4" />
                        Zurück zur Übersicht
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="flex flex-wrap items-center gap-4 mb-6">
                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                                {article.category}
                            </Badge>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(article.date)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                                <Clock className="w-4 h-4" />
                                <span>{article.read_time}</span>
                            </div>
                        </div>

                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-12 font-display leading-[1.1] text-gradient">
                            {article.title}
                        </h1>

                        <div className="news-article-content prose prose-invert max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: formatContent(article.content) }} />
                        </div>
                    </motion.div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default NewsDetail;
