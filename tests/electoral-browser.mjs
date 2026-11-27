import {chromium} from '@playwright/test';
import fs from 'node:fs';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,headless:true});
 const errors=[]; const pages=['','history','districts','centres','streams','demographics','socioeconomic','geography','findings','methodology'];
 fs.mkdirSync('test-results/electoral/screenshots',{recursive:true});
 for(const width of [1440,768]){
  const p=await b.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(e.message));
  for(const route of pages){
   await p.goto('http://localhost:3300/analisaprn2026/'+route);await p.locator('h1').waitFor();await p.waitForTimeout(350);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('overflow '+width+' '+route);
   await p.screenshot({path:'test-results/electoral/screenshots/'+(route||'overview')+'-'+width+'.png',fullPage:false});
  }
  await p.close();
 }
 const p=await b.newPage({viewport:{width:1440,height:1000}});
 await p.goto('http://localhost:3300/analisaprn2026/streams');
 if(!await p.locator('.app.light').count() || await p.locator('html').getAttribute('lang')!=='ms')throw Error('Default language/theme incorrect');
 await p.getByRole('heading',{name:'Undi BERSAMA mengikut saluran — PRN 2026',exact:true}).waitFor();
 await p.getByRole('button',{name:'English',exact:true}).click();
 await p.getByLabel('Centre',{exact:true}).selectOption('SRA JAIM Ar-Rahman');
 await p.getByLabel('Stream',{exact:true}).selectOption('3');
 if(!(await p.locator('tbody').innerText()).includes('N/A'))throw Error('Missing values lost');
 await p.getByLabel('Stream',{exact:true}).selectOption('all');
 await p.getByRole('button',{name:'%',exact:true}).first().click();
 const download=p.waitForEvent('download');await p.getByRole('button',{name:'CSV',exact:true}).click();console.log('CSV', (await download).suggestedFilename());
 const png=p.waitForEvent('download');await p.getByRole('button',{name:'PNG ↓',exact:true}).first().click();console.log('PNG',(await png).suggestedFilename());
 await p.getByRole('button',{name:'Bahasa Melayu',exact:true}).click();
 await p.getByRole('button',{name:'Tukar mod warna',exact:true}).click();
 await p.getByRole('button',{name:'Tukar mod warna',exact:true}).click();
 await p.getByRole('link',{name:'Demografi pemilih',exact:true}).click();
 if(!(await p.locator('html').getAttribute('lang')).includes('ms'))throw Error('language lost');
 if(!await p.locator('.app.light').count())throw Error('theme lost');
 await p.screenshot({path:'test-results/electoral/screenshots/demographics-light-ms.png'});
 await p.goto('http://localhost:3300/analisaprn2026/');
 await p.getByLabel('Pilihan raya',{exact:true}).selectOption('2021');
 if(!(await p.locator('.kpis').first().innerText()).includes('N/A'))throw Error('2021 missing invalid');
 console.log('Browser errors',errors);if(errors.length)throw Error(errors.join('\n'));
 await b.close();fs.writeFileSync('test-results/electoral/browser-results.json',JSON.stringify({viewports:[1440,768],pages:10,overflow:false,errors,exports:['CSV','PNG'],missingValues:'pass',languageTheme:'pass'},null,2));
})();
