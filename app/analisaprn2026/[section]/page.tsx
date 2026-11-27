import Dashboard from '@/components/electoral/dashboard';
import { notFound } from 'next/navigation';
const pages=['history','districts','centres','streams','demographics','socioeconomic','geography','findings','methodology'];
export function generateStaticParams(){return pages.map(section=>({section}))}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!pages.includes(section))notFound();return <Dashboard section={section}/>}
