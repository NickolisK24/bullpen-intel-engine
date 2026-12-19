import { useEffect } from 'react'
import { BrowserRouter, useLocation, Navigate, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Footer from './components/layout/Footer'
import Stories from './components/stories/Stories'
import Dashboard from './components/dashboard/Dashboard'
import BullpenRoute from './components/bullpen/BullpenRoute'
import PitcherPage from './components/bullpen/PitcherPage'
import MatchupPage from './components/bullpen/MatchupPage'
import SearchPage from './components/search/SearchPage'
import MediaPress from './components/media/MediaPress'
import About from './components/about/About'
import HowToRead from './components/guide/HowToRead'
import Methodology from './components/methodology/Methodology'
import DataTrust from './components/trust/DataTrust'
import PrivatePosts from './components/posts/PrivatePosts'
import SignIn from './components/auth/SignIn'
import VerifySignIn from './components/auth/VerifySignIn'
import { PRIVATE_POSTS_PATH } from './components/posts/privatePostsView'
import { cleanupLaunchPreferredTeamStorage } from './utils/preferredTeam'
import TrafficRouteObserver from './components/TrafficRouteObserver'
import TrafficIntelligenceAdmin from './components/admin/TrafficIntelligenceAdmin'
import { TRAFFIC_REPORTING_PATH } from './utils/trafficReporting'
import ShareArtifactOperations from './components/admin/ShareArtifactOperations'
import { SHARE_ARTIFACT_OPERATIONS_PATH } from './utils/shareArtifactOperations'
import PublicShareArtifactPage from './components/share/PublicShareArtifactPage'
import TeamHistoryPage from './components/history/TeamHistoryPage'
import TonightPage from './components/tonight/TonightPage'
import NotFound from './components/NotFound'
import RouteMetadata from './components/RouteMetadata'
import RouteAccessibility from './components/RouteAccessibility'

export const APP_ROUTES = [
  // Tonight v1 is the BaseballOS home (TN-10). /tonight renders the same page;
  // /today stays an alias of the canonical root. The legacy Home composition is
  // unrouted and dormant until TN-11 decides its retirement.
  { path: '/', Component: TonightPage },
  { path: '/today', redirectTo: '/' },
  { path: '/dashboard', Component: Dashboard },
  { path: '/bullpen', Component: BullpenRoute },
  { path: '/pitcher/:id', Component: PitcherPage },
  { path: '/matchup/:gameId', Component: MatchupPage },
  { path: '/search', Component: SearchPage },
  { path: '/stories', Component: Stories },
  { path: '/about', Component: About },
  { path: '/media', Component: MediaPress },
  { path: '/how-to-read', Component: HowToRead },
  { path: '/methodology', Component: Methodology },
  { path: '/trust', Component: DataTrust },
  { path: '/signin', Component: SignIn },
  { path: '/auth/verify', Component: VerifySignIn },
  { path: TRAFFIC_REPORTING_PATH, Component: TrafficIntelligenceAdmin },
  { path: SHARE_ARTIFACT_OPERATIONS_PATH, Component: ShareArtifactOperations },
  { path: '/share/:publicId', Component: PublicShareArtifactPage },
  { path: '/history/team/:abbr', Component: TeamHistoryPage },
  { path: PRIVATE_POSTS_PATH, Component: PrivatePosts },
  { path: '/tonight', Component: TonightPage },
  { path: '*', Component: NotFound },
]

export function AppRoutes() {
  return (
    <Routes>
      {APP_ROUTES.map(({ path, Component, redirectTo }) => (
        <Route
          key={path}
          path={path}
          element={redirectTo ? <Navigate to={redirectTo} replace /> : <Component />}
        />
      ))}
    </Routes>
  )
}

export function ApplicationLayout({initialEvidence}) {
  const location = useLocation()
  const researchPage = location.pathname.startsWith('/pitcher/') || location.pathname.startsWith('/history/team/') ||
    (location.pathname === '/bullpen' && new URLSearchParams(location.search).has('team'))
  useEffect(() => {
    cleanupLaunchPreferredTeamStorage()
  }, [])

  return (
    <>
      <TrafficRouteObserver />
      <RouteMetadata />
      <RouteAccessibility />
      <div className="app-shell bg-noise flex-col xl:flex-row">
        <a
          href="#main-content"
          className="skip-link"
        >
          Skip to main content
        </a>
        <Sidebar />
        <main id="main-content" tabIndex={-1} data-research={researchPage || undefined} className="flex-1 min-w-0 xl:ml-56">
          <AppRoutes />
          <Footer initialEvidence={initialEvidence} />
        </main>
      </div>
    </>
  )
}

export default function App() {
  return <BrowserRouter><ApplicationLayout /></BrowserRouter>
}
