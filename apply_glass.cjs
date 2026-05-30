const fs = require('fs');
const path = require('path');

const GLOBAL_BG = 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-[#070B1F] to-black';
const GLASS_BG = 'bg-white/5 backdrop-blur-md border border-white/10';

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            
            // 1. Replace all hardcoded solid dark colors with GLASS_BG
            content = content.replace(/bg-\[#(11182E|0a0b1e|131A2B|1c2541|1A223E)\](\/\d+)?/g, GLASS_BG);
            content = content.replace(/bg-slate-(800|900|950)(\/\d+)?/g, GLASS_BG);
            content = content.replace(/bg-gray-(800|900|950)(\/\d+)?/g, GLASS_BG);
            
            // 2. Clean up duplicate borders
            content = content.replace(/border border-white\/10 border-white\/\d+/g, 'border border-white/10');
            content = content.replace(/border border-white\/10 border border-white\/\d+/g, 'border border-white/10');
            content = content.replace(/border border-white\/10 border border-\[\#.*?\](\/\d+)?/g, 'border border-white/10');
            content = content.replace(/border border-white\/10 border-\[\#.*?\](\/\d+)?/g, 'border border-white/10');
            content = content.replace(/border border-white\/10 border-slate-\d+(\/\d+)?/g, 'border border-white/10');

            // 3. Fix full page backgrounds so they use the GLOBAL_BG instead of GLASS_BG
            // E.g., App.tsx, Login.tsx, Talepler.tsx min-h-screen divs
            content = content.replace(new RegExp(`min-h-screen ${GLASS_BG}`, 'g'), `min-h-screen ${GLOBAL_BG}`);
            content = content.replace(new RegExp(`${GLASS_BG} min-h-screen`, 'g'), `${GLOBAL_BG} min-h-screen`);
            content = content.replace(new RegExp(`${GLASS_BG} font-sans text-slate-100 min-h-screen`, 'g'), `${GLOBAL_BG} font-sans text-slate-100 min-h-screen`);
            content = content.replace(new RegExp(`flex flex-col items-center justify-center min-h-screen ${GLASS_BG}`, 'g'), `flex flex-col items-center justify-center min-h-screen ${GLOBAL_BG}`);

            // 4. Update the shadow for Anti-Gravity feel
            content = content.replace(/shadow-lg/g, 'shadow-[0_0_15px_rgba(77,124,255,0.15)]');
            content = content.replace(/shadow-xl/g, 'shadow-[0_0_20px_rgba(77,124,255,0.2)]');
            content = content.replace(/shadow-2xl/g, 'shadow-[0_0_25px_rgba(77,124,255,0.3)]');
            
            // Remove flat shadows
            content = content.replace(/shadow-\[4px_0_30px_rgba\(0,0,0,0\.5\)\]/g, 'shadow-[0_0_15px_rgba(77,124,255,0.15)]');
            content = content.replace(/shadow-\[0_12px_40px_rgba\(0,0,0,0\.5\)\]/g, 'shadow-[0_0_25px_rgba(77,124,255,0.3)]');

            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log('Updated', fullPath);
            }
        }
    }
}

processDir('./src/pages');
processDir('./src/components');
processDir('./src');
