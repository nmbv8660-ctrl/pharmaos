/**
 * RESUMABLE enrichment script — saves after EVERY batch
 * Can be restarted if killed; skips already-enriched medicines
 */
const fs = require('fs');
const path = require('path');

const MEDICINES_PATH = path.join(__dirname, '..', 'src', 'lib', 'pharma', 'medicines.json');
const BATCH_SIZE = 50;
const DELAY_MS = 500;
const MAX_RUNTIME_MS = 540000; // 9 minutes (leave 1 min buffer for bash timeout)

async function main() {
  const ZAI = (await import('z-ai-web-dev-sdk')).default;
  const zai = await ZAI.create();

  const medicines = JSON.parse(fs.readFileSync(MEDICINES_PATH, 'utf-8'));
  const startTime = Date.now();

  // Find medicines that still need enrichment
  let idx = 0;
  while (idx < medicines.length && medicines[idx].units_per_pack && medicines[idx].units_per_pack > 0) {
    idx++;
  }

  if (idx >= medicines.length) {
    console.log('All medicines already enriched!');
    return;
  }

  console.log(`Starting from index ${idx}, ${medicines.length - idx} remaining`);

  let success = 0, fallback = 0, apiErrors = 0;
  const totalBatches = Math.ceil((medicines.length - idx) / BATCH_SIZE);
  let batchNum = 0;

  for (let i = idx; i < medicines.length; i += BATCH_SIZE) {
    // Check if we're running too long
    if (Date.now() - startTime > MAX_RUNTIME_MS) {
      console.log(`\n⏰ Time limit reached, saving and exiting. Restart to continue.`);
      break;
    }

    batchNum++;
    const batch = medicines.slice(i, i + BATCH_SIZE);
    const needEnrich = batch.filter(m => !m.units_per_pack || m.units_per_pack === 0);
    if (needEnrich.length === 0) continue;

    const medList = needEnrich.map((m, j) =>
      `${j + 1}. ${m.name} | ${m.dosage_form || ''} | ${m.strength || ''}`
    ).join('\n');

    const prompt = `Pakistani pharmacy. For each medicine, give standard units_per_pack. Return ONLY JSON: [{"n":"name","u":number}]

${medList}`;

    try {
      const response = await zai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        max_tokens: 2000,
      });

      const content = response.choices?.[0]?.message?.content || '';
      const jsonMatch = content.match(/\[[\s\S]*\]/);

      if (jsonMatch) {
        const unitsData = JSON.parse(jsonMatch[0]);
        for (const item of unitsData) {
          const name = item.n || item.name || '';
          const upp = item.u || item.units_per_pack || 0;
          const med = batch.find(m =>
            m.name.toLowerCase() === name.toLowerCase() ||
            m.name.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(m.name.toLowerCase())
          );
          if (med && upp && upp > 0) {
            med.units_per_pack = parseInt(upp);
            success++;
          }
        }
      }
      process.stdout.write(`✅`);
    } catch (err) {
      process.stdout.write(`❌`);
      apiErrors++;
    }

    // Fallback for unenriched
    for (const med of batch) {
      if (!med.units_per_pack || med.units_per_pack === 0) {
        const df = (med.dosage_form || '').toLowerCase();
        if (df.includes('tablet') || df.includes('capsule') || df.includes('cap')) med.units_per_pack = 10;
        else if (df.includes('syrup') || df.includes('susp')) med.units_per_pack = 120;
        else if (df.includes('injection') || df.includes('inj')) med.units_per_pack = 1;
        else if (df.includes('drop')) med.units_per_pack = 10;
        else if (df.includes('cream') || df.includes('oint')) med.units_per_pack = 20;
        else med.units_per_pack = 1;
        med.auto_estimated = true;
        fallback++;
      }
    }

    // SAVE AFTER EVERY BATCH
    fs.writeFileSync(MEDICINES_PATH, JSON.stringify(medicines, null, 2));

    if (batchNum % 20 === 0) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
      const total = i + batch.length;
      const pct = ((total / medicines.length) * 100).toFixed(1);
      console.log(`\n${pct}% (${total}/${medicines.length}) | AI:${success} FB:${fallback} Err:${apiErrors} | ${elapsed}s\n`);
    }

    await new Promise(r => setTimeout(r, DELAY_MS));
  }

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(0);
  const allAI = medicines.filter(m => m.units_per_pack && !m.auto_estimated).length;
  const allFB = medicines.filter(m => m.auto_estimated).length;
  const allDone = medicines.filter(m => m.units_per_pack && m.units_per_pack > 0).length;

  console.log(`\n============================================================`);
  console.log(`PROGRESS REPORT (may be partial — restart to continue)`);
  console.log(`============================================================`);
  console.log(`Total: ${medicines.length} | Enriched: ${allDone} (${((allDone/medicines.length)*100).toFixed(1)}%)`);
  console.log(`AI-generated: ${allAI} | Auto-estimated: ${allFB}`);
  console.log(`This session: AI:${success} FB:${fallback} Err:${apiErrors} | ${totalTime}s`);
  console.log(`============================================================`);
}

main().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
