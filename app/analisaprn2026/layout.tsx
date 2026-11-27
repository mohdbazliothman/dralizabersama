import type { Metadata } from 'next';
import './electoral.css';
import {ControlsProvider} from '@/components/electoral/controls';
export const metadata: Metadata = {
 title: 'Bukit Katil Electoral Intelligence',
 description: 'PRN Melaka 2026 — Post-Mortem & Historical Election Analysis. Aggregate retrospective research.',
 alternates: {canonical: '/analisaprn2026'},
 openGraph: {title:'Bukit Katil Electoral Intelligence',description:'Aggregate retrospective election analysis.',url:'/analisaprn2026'},
 robots: {index:false,follow:false},
};
export default function Layout({children}:{children:React.ReactNode}) {
 return <div id="kandungan" className="electoral-dashboard"><ControlsProvider>{children}</ControlsProvider></div>;
}
