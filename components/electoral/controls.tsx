'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
function useStateControls(){
 const [ms,setMs]=useState(false),[light,setLight]=useState(false),[menu,setMenu]=useState(false);
 const [year,setYear]=useState(2026),[district,setDistrict]=useState('all'),[centre,setCentre]=useState('all'),[stream,setStream]=useState('all'),[search,setSearch]=useState(''),[percent,setPercent]=useState(false),[stacked,setStacked]=useState(false);
 useEffect(()=>{document.documentElement.lang=ms?'ms':'en'},[ms]);
 return {ms,setMs,light,setLight,menu,setMenu,year,setYear,district,setDistrict,centre,setCentre,stream,setStream,search,setSearch,percent,setPercent,stacked,setStacked};
}
const Controls=createContext<ReturnType<typeof useStateControls>|null>(null);
export function ControlsProvider({children}:{children:ReactNode}){const controls=useStateControls();return <Controls.Provider value={controls}>{children}</Controls.Provider>}
export function useControls(){const value=useContext(Controls);if(!value)throw new Error('Missing controls provider');return value}
