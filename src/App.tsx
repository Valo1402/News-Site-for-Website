import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";

const queryClient = new QueryClient();

const App = () => (
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/news" replace />} />
                <Route path="/news" element={<News />} />
                <Route path="/news/:slug" element={<NewsDetail />} />
                <Route path="*" element={<Navigate to="/news" replace />} />
            </Routes>
        </BrowserRouter>
    </QueryClientProvider>
);

export default App;
