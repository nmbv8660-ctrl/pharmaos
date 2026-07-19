/**
 * AI Generic Name Inference — Step 2 (AI only)
 * Uses z-ai CLI for resilience (built-in timeout handling)
 * Processes in batches of 50, saves after each batch
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function main() {
  const catalogPath = path.join(__dirname, '..', 'public', 'medicines-catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
  
  const needsAI = catalog.filter(m => !m.generic_name || m.generic_name.trim() === '');
  console.log('Needs AI inference:', needsAI.length);
  
  const batchSize = 50;
  let aiInferred = 0;
  let aiFailed = 0;
  
  for (let i = 0; i < needsAI.length; i += batchSize) {
    const batch = needsAI.slice(i, i + batchSize);
    const batchNum = Math.floor(i / batchSize) + 1;
    const totalBatches = Math.ceil(needsAI.length / batchSize);
    
    const namesList = batch.map((m, idx) => `${idx + 1}. ${m.name}`).join('\n');
    const prompt = `For each medicine below, give the GENERIC NAME (active ingredient). Return as "number. GenericName" per line. If unknown, write "unknown".\n\n${namesList}`;
    
    try {
      // Use z-ai CLI with timeout
      const result = execSync(
        `z-ai chat --prompt "${prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n')}" --model glm-4-flash`,
        { timeout: 30000, encoding: 'utf-8', maxBuffer: 1024 * 1024 * 10 }
      );
      
      // Parse the response
      const lines = result.split('\n').filter(l => l.match(/^\d+\./));
      
      for (let j = 0; j < batch.length && j < lines.length; j++) {
        const match = lines[j].match(/\d+\.\s*(.+)/);
        if (match) {
          const generic = match[1].trim();
          if (generic && generic.toLowerCase() !== 'unknown' && generic.length > 2) {
            batch[j].generic_name = generic;
            aiInferred++;
          } else { aiFailed++; }
        } else { aiFailed++; }
      }
    } catch (err) {
      console.log(`  Batch ${batchNum}/${totalBatches}: ERROR - ${err.message.substring(0, 80)}`);
      aiFailed += batch.length;
    }
    
    // Save every 5 batches
    if (batchNum % 5 === 0) {
      fs.writeFileSync(catalogPath, JSON.stringify(catalog));
      console.log(`  Batch ${batchNum}/${totalBatches}: ${aiInferred} inferred, ${aiFailed} failed (saved)`);
    }
    
    // Small delay
    if (i + batchSize < needsAI.length) await new Promise(r => setTimeout(r, 200));
  }
  
  // Final save
  fs.writeFileSync(catalogPath, JSON.stringify(catalog));
  
  const filled = catalog.filter(m => m.generic_name && m.generic_name.trim() !== '').length;
  console.log(`\nDone! AI inferred: ${aiInferred} | Failed: ${aiFailed}`);
  console.log(`Total filled: ${filled} / ${catalog.length} (${Math.round(filled/catalog.length*100)}%)`);
}

main().catch(err => { console.error('Failed:', err); process.exit(1); });
