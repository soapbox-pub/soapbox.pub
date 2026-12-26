import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";

import Index from "./pages/Index";
import About from "./pages/About";
import Din from "./pages/Din";
import Ecosystem from "./pages/Ecosystem";
import GetInvolved from "./pages/GetInvolved";
import Agora from "./pages/Agora";
import Armada from "./pages/Armada";
import Npanel from "./pages/Npanel";
import Showcase from "./pages/Showcase";
import Toybox from "./pages/Toybox";
import Toolbox from "./pages/Toolbox";
import BlogIndex from "./pages/blog/BlogIndex";
import BlogPostPage from "./pages/blog/BlogPostPage";
import AuthorPage from "./pages/blog/AuthorPage";
import Search from "./pages/Search";
import NotFound from "./pages/NotFound";
import ShakespeareResources from "./pages/ShakespeareResources";
import ShakespeareCommunity from "./pages/ShakespeareCommunity";
import SoapboxSessions from "./pages/SoapboxSessions";
import HalloweenHackathon from "./pages/HalloweenHackathon";
import MediaKit from "./pages/MediaKit";
import SoftwareEthicsPledge from "./pages/SoftwareEthicsPledge";
import Donate from "./pages/Donate";
import Transparency from "./pages/Transparency";
import Security from "./pages/Security";
import TransparencyReport from "./pages/transparency/TransparencyReport";

// Tool pages
import Ditto from "./pages/tools/Ditto";
import Nostrify from "./pages/tools/Nostrify";
import Stacks from "./pages/tools/Stacks";
import MKStack from "./pages/tools/MKStack";
import Nostrbook from "./pages/tools/Nostrbook";
import NostrHub from "./pages/tools/NostrHub";
import Shakespeare from "./pages/tools/Shakespeare";

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Index />} />
        {/* Old mockup URL for the now-live home page */}
        <Route path="/home-mockup" element={<Navigate to="/" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/din" element={<Din />} />
        <Route path="/dinos" element={<Navigate to="/din" replace />} />
        <Route path="/ecosystem" element={<Ecosystem />} />
        <Route path="/get-involved" element={<GetInvolved />} />
        <Route path="/tools" element={<Navigate to="/toolbox" replace />} />
        {/* Primary routes for promoted tools */}
        <Route path="/ditto" element={<Ditto />} />
        <Route path="/shakespeare" element={<Shakespeare />} />
        <Route path="/mkstack" element={<MKStack />} />
        {/* Other tool pages */}
        <Route path="/tools/nostrify" element={<Nostrify />} />
        <Route path="/tools/stacks" element={<Stacks />} />
        <Route path="/tools/nostrbook" element={<Nostrbook />} />
        <Route path="/tools/nostrhub" element={<NostrHub />} />
        {/* Backwards compatibility redirects */}
        <Route path="/tools/ditto" element={<Navigate to="/ditto" replace />} />
        <Route path="/tools/shakespeare" element={<Navigate to="/shakespeare" replace />} />
        <Route path="/tools/mkstack" element={<Navigate to="/mkstack" replace />} />
        {/* Agora landing page */}
        <Route path="/agora" element={<Agora />} />
        {/* Armada landing page */}
        <Route path="/armada" element={<Armada />} />
        {/* npanel landing page */}
        <Route path="/npanel" element={<Npanel />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="/toybox" element={<Toybox />} />
        <Route path="/toolbox" element={<Toolbox />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/author/:slug" element={<AuthorPage />} />
        <Route path="/blog/is-it-your-community-or-not" element={<Navigate to="/blog/how-to-self-host-armada" replace />} />
        <Route path="/blog/prompt-better-projects" element={<Navigate to="/blog/how-to-prompt-better-projects" replace />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/shakespeare-resources" element={<ShakespeareResources />} />
        <Route path="/shakespeare-community" element={<ShakespeareCommunity />} />
        {/* Redirect common variations to shakespeare-resources */}
        <Route path="/resource-center" element={<Navigate to="/shakespeare-resources" replace />} />
        <Route path="/resources" element={<Navigate to="/shakespeare-resources" replace />} />
        <Route path="/soapbox-sessions" element={<SoapboxSessions />} />
        <Route path="/halloween-hackathon" element={<HalloweenHackathon />} />
        <Route path="/media-kit" element={<MediaKit />} />
        <Route path="/ethics" element={<SoftwareEthicsPledge />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/transparency" element={<Transparency />} />
        <Route path="/transparency/:slug" element={<TransparencyReport />} />
        <Route path="/security" element={<Security />} />
        <Route path="/search" element={<Search />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
export default AppRouter;