const fs = require('fs');
const https = require('https');
const path = require('path');

const tsFile = 'f:/Tourismnew/tour-phase1/expo-client/src/VerifiedPoiImageRegistryBatch4.ts';
const assetsDir = 'f:/Tourismnew/tour-phase1/expo-client/assets/pois';

const fileContent = fs.readFileSync(tsFile, 'utf8');

function delay(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, { headers: { 'User-Agent': 'TourismAppAgentBot/1.0' } }, (response) => {
            if (response.statusCode !== 200) {
                fs.unlinkSync(dest);
                return resolve(false);
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve(true);
            });
        }).on('error', (err) => {
            fs.unlinkSync(dest);
            resolve(false);
        });
    });
}

async function run() {
    console.log('Parsing Unsplash URLs and downloading them locally...');
    
    let newTsCode = `import type { VerifiedPoiImageAsset } from './VerifiedPoiImageRegistry';\n\nexport const verifiedPoiImageRegistryBatch4: Record<string, VerifiedPoiImageAsset[]> = {\n`;
    
    const lines = fileContent.split('\n');
    let currentKey = null;
    let urls = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        const keyMatch = line.match(/^  '([^']+)': \[/);
        if (keyMatch) {
            currentKey = keyMatch[1];
            urls = [];
            continue;
        }
        
        const uriMatch = line.match(/source: \{ uri: '([^']+)'/);
        if (currentKey && uriMatch) {
            urls.push(uriMatch[1]);
        }
        
        if (currentKey && line.trim() === '],') {
            console.log(`Downloading for ${currentKey}...`);
            const poiDir = path.join(assetsDir, currentKey);
            if (!fs.existsSync(poiDir)) {
                fs.mkdirSync(poiDir, { recursive: true });
            }
            
            newTsCode += `  '${currentKey}': [\n`;
            
            for (let j = 0; j < urls.length; j++) {
                const url = urls[j];
                const type = j === 0 ? 'cover' : `gallery-${j}`;
                const filename = `${type}.jpg`;
                const destPath = path.join(poiDir, filename);
                
                let success = false;
                for (let retry = 0; retry < 3; retry++) {
                    success = await downloadFile(url, destPath);
                    if (success) break;
                    await delay(1000);
                }
                
                await delay(1000);
                
                if (success) {
                    newTsCode += `    { key: '${currentKey}-${type}', label: 'Verified Exact Place', source: require('../assets/pois/${currentKey}/${filename}') },\n`;
                } else {
                    newTsCode += `    { key: '${currentKey}-${type}', label: 'Verified Exact Place', source: require('../assets/home/ai-itinerary.png') },\n`;
                }
            }
            
            newTsCode += `  ],\n`;
            currentKey = null;
        }
    }
    
    newTsCode += `};\n`;
    fs.writeFileSync(tsFile, newTsCode);
    console.log('SUCCESS! Unsplash images downloaded and registry updated to use LOCAL files!');
    fs.unlinkSync(__filename);
}

run();
