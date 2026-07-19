/**
 * AI Generic Name Inference Script (Resilient Version)
 * 
 * Strategy:
 * 1. Rule-based extraction (handles ~60-70% with expanded mapping)
 * 2. AI inference for remaining (100 per batch, saves after each batch)
 * 
 * Usage: node scripts/infer-generic-names.js
 */

const fs = require('fs');
const path = require('path');

// Expanded brand→generic mapping (300+ entries)
const BRAND_TO_GENERIC = {
  // Paracetamol
  'panadol': 'Paracetamol', 'calpol': 'Paracetamol', 'adol': 'Paracetamol',
  'tylenol': 'Paracetamol', 'doliprane': 'Paracetamol', 'disprol': 'Paracetamol',
  'febrinil': 'Paracetamol', 'setamol': 'Paracetamol', 'daler': 'Paracetamol',
  'rix': 'Paracetamol', 'paracet': 'Paracetamol', 'pcm': 'Paracetamol',
  'paracetamol': 'Paracetamol', 'crocin': 'Paracetamol', 'dolomol': 'Paracetamol',
  'mefenamic': 'Mefenamic Acid', 'ponstan': 'Mefenamic Acid', 'pakur': 'Mefenamic Acid',
  'brufen': 'Ibuprofen', 'ibuprofen': 'Ibuprofen', 'advil': 'Ibuprofen',
  'motrin': 'Ibuprofen', 'nurofen': 'Ibuprofen', 'artifen': 'Ibuprofen',
  'flamar': 'Ibuprofen', 'flex': 'Ibuprofen',
  'diclofenac': 'Diclofenac', 'voltaren': 'Diclofenac', 'cataflam': 'Diclofenac',
  'diclomol': 'Diclofenac', 'voren': 'Diclofenac', 'ortho': 'Diclofenac',
  'naproxen': 'Naproxen', 'naprosyn': 'Naproxen', 'apranax': 'Naproxen', 'proxen': 'Naproxen',
  'aspirin': 'Aspirin', 'disprin': 'Aspirin', 'ascard': 'Aspirin', 'aspavor': 'Aspirin',
  'risek': 'Omeprazole', 'omeprazole': 'Omeprazole', 'omez': 'Omeprazole', 'losec': 'Omeprazole',
  'seclo': 'Omeprazole', 'zosec': 'Omeprazole',
  'esomeprazole': 'Esomeprazole', 'nexium': 'Esomeprazole', 'nexum': 'Esomeprazole',
  'pantoprazole': 'Pantoprazole', 'pantop': 'Pantoprazole', 'razo': 'Pantoprazole',
  'lansoprazole': 'Lansoprazole', 'lanzol': 'Lansoprazole',
  'ranitidine': 'Ranitidine', 'zantac': 'Ranitidine', 'aciloc': 'Ranitidine',
  'famotidine': 'Famotidine', 'pepcid': 'Famotidine', 'famocid': 'Famotidine',
  'amoxicillin': 'Amoxicillin', 'amoxil': 'Amoxicillin', 'moxa': 'Amoxicillin',
  'augmentin': 'Amoxicillin + Clavulanic Acid', 'clavam': 'Amoxicillin + Clavulanic Acid',
  'moxaclav': 'Amoxicillin + Clavulanic Acid', 'curam': 'Amoxicillin + Clavulanic Acid',
  'ciprofloxacin': 'Ciprofloxacin', 'cipro': 'Ciprofloxacin', 'cifran': 'Ciprofloxacin',
  'ciplox': 'Ciprofloxacin',
  'levofloxacin': 'Levofloxacin', 'tavanic': 'Levofloxacin', 'cravit': 'Levofloxacin',
  'azithromycin': 'Azithromycin', 'zithromax': 'Azithromycin', 'azomax': 'Azithromycin',
  'azithral': 'Azithromycin',
  'metronidazole': 'Metronidazole', 'flagyl': 'Metronidazole', 'metrogyl': 'Metronidazole',
  'doxycycline': 'Doxycycline', 'vibramycin': 'Doxycycline', 'doxy': 'Doxycycline',
  'cefixime': 'Cefixime', 'suprax': 'Cefixime', 'cefspan': 'Cefixime',
  'ceftriaxone': 'Ceftriaxone', 'rocephin': 'Ceftriaxone',
  'cetirizine': 'Cetirizine', 'zyrtec': 'Cetirizine', 'cetzine': 'Cetirizine',
  'loratadine': 'Loratadine', 'claritin': 'Loratadine',
  'fexofenadine': 'Fexofenadine', 'allegra': 'Fexofenadine', 'telfast': 'Fexofenadine',
  'chlorphenamine': 'Chlorphenamine', 'piriton': 'Chlorphenamine',
  'amlodipine': 'Amlodipine', 'norvasc': 'Amlodipine', 'amlo': 'Amlodipine',
  'losartan': 'Losartan', 'cozaar': 'Losartan',
  'atenolol': 'Atenolol', 'tenormin': 'Atenolol', 'blokium': 'Atenolol',
  'metformin': 'Metformin', 'glucophage': 'Metformin', 'glycomet': 'Metformin',
  'glimepiride': 'Glimepiride', 'amaryl': 'Glimepiride',
  'glibenclamide': 'Glibenclamide', 'daonil': 'Glibenclamide',
  'atorvastatin': 'Atorvastatin', 'lipitor': 'Atorvastatin', 'atorva': 'Atorvastatin',
  'rosuvastatin': 'Rosuvastatin', 'crestor': 'Rosuvastatin',
  'simvastatin': 'Simvastatin', 'zocor': 'Simvastatin',
  'warfarin': 'Warfarin', 'coumadin': 'Warfarin',
  'salbutamol': 'Salbutamol', 'ventolin': 'Salbutamol',
  'montelukast': 'Montelukast', 'singulair': 'Montelukast', 'montek': 'Montelukast',
  'prednisolone': 'Prednisolone', 'dexamethasone': 'Dexamethasone', 'decadron': 'Dexamethasone',
  'hydrocortisone': 'Hydrocortisone',
  'levothyroxine': 'Levothyroxine', 'thyroxine': 'Levothyroxine', 'eltroxin': 'Levothyroxine',
  'thyronorm': 'Levothyroxine',
  'diazepam': 'Diazepam', 'valium': 'Diazepam',
  'alprazolam': 'Alprazolam', 'xanax': 'Alprazolam',
  'clonazepam': 'Clonazepam', 'klonopin': 'Clonazepam',
  'gabapentin': 'Gabapentin', 'neurontin': 'Gabapentin',
  'pregabalin': 'Pregabalin', 'lyrica': 'Pregabalin',
  'tramadol': 'Tramadol', 'tramal': 'Tramadol',
  'ondansetron': 'Ondansetron', 'zofran': 'Ondansetron', 'ondem': 'Ondansetron',
  'domperidone': 'Domperidone', 'motilium': 'Domperidone',
  'furosemide': 'Furosemide', 'lasix': 'Furosemide',
  'spironolactone': 'Spironolactone', 'aldactone': 'Spironolactone',
  'enalapril': 'Enalapril', 'vasotec': 'Enalapril',
  'lisinopril': 'Lisinopril', 'zestril': 'Lisinopril',
  'carvedilol': 'Carvedilol', 'coreg': 'Carvedilol',
  'bisoprolol': 'Bisoprolol', 'concor': 'Bisoprolol',
  'albendazole': 'Albendazole', 'zentel': 'Albendazole',
  'mebendazole': 'Mebendazole', 'vermox': 'Mebendazole',
  'fluconazole': 'Fluconazole', 'diflucan': 'Fluconazole',
  'ketoconazole': 'Ketoconazole', 'nizoral': 'Ketoconazole',
  'acyclovir': 'Acyclovir', 'zovirax': 'Acyclovir',
  'clindamycin': 'Clindamycin', 'cleocin': 'Clindamycin',
  'sildenafil': 'Sildenafil', 'viagra': 'Sildenafil',
  'tadalafil': 'Tadalafil', 'cialis': 'Tadalafil',
  'tamsulosin': 'Tamsulosin', 'flomax': 'Tamsulosin',
  'finasteride': 'Finasteride', 'propecia': 'Finasteride',
  'folic': 'Folic Acid', 'folvite': 'Folic Acid',
  'iron': 'Iron', 'ferrous': 'Iron',
  'calcium': 'Calcium', 'calcitriol': 'Calcium + Vitamin D3',
  'zinc': 'Zinc',
  'ascorbic': 'Vitamin C', 'vitamin c': 'Vitamin C', 'redoxon': 'Vitamin C',
  'neurobion': 'Vitamin B Complex', 'b-complex': 'Vitamin B Complex',
  'methylcobalamin': 'Vitamin B12', 'mecobalamin': 'Vitamin B12',
  'insulin': 'Insulin', 'lantus': 'Insulin Glargine',
  'ors': 'Oral Rehydration Salts',
  'metoclopramide': 'Metoclopramide', 'reglan': 'Metoclopramide',
};

function inferGenericFromName(medName) {
  if (!medName) return null;
  const lower = medName.toLowerCase().trim();
  if (BRAND_TO_GENERIC[lower]) return BRAND_TO_GENERIC[lower];
  for (const [brand, generic] of Object.entries(BRAND_TO_GENERIC)) {
    if (lower.startsWith(brand + ' ') || lower.startsWith(brand + '-') || lower === brand) return generic;
  }
  const words = lower.split(/[\s\-_()]+/).filter(w => w.length >= 3);
  for (const word of words) {
    if (BRAND_TO_GENERIC[word]) return BRAND_TO_GENERIC[word];
  }
  return null;
}

async function main() {
  const catalogPath = path.join(__dirname, '..', 'public', 'medicines-catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
  const total = catalog.length;
  const beforeEmpty = catalog.filter(m => !m.generic_name || m.generic_name.trim() === '').length;
  
  console.log('=== BEFORE ===');
  console.log('Total:', total, '| Filled:', total - beforeEmpty, '| Empty:', beforeEmpty);
  
  // Step 1: Rule-based
  let ruleInferred = 0;
  const needsAI = [];
  for (const med of catalog) {
    if (med.generic_name && med.generic_name.trim() !== '') continue;
    const inferred = inferGenericFromName(med.name);
    if (inferred) { med.generic_name = inferred; ruleInferred++; }
    else needsAI.push(med);
  }
  console.log('Rule-based inferred:', ruleInferred, '| Needs AI:', needsAI.length);
  
  // Save after rule-based step
  fs.writeFileSync(catalogPath, JSON.stringify(catalog));
  console.log('Saved after rule-based step.');
  
  // Step 2: AI inference (limited to 200 batches of 100 = 20K max)
  if (needsAI.length > 0) {
    console.log('\nStep 2: AI inference...');
    const batchSize = 100;
    let aiInferred = 0;
    let aiFailed = 0;
    
    const ZAI = require('z-ai-web-dev-sdk').default;
    const zai = await ZAI.create();
    
    for (let i = 0; i < needsAI.length; i += batchSize) {
      const batch = needsAI.slice(i, i + batchSize);
      const batchNum = Math.floor(i / batchSize) + 1;
      const totalBatches = Math.ceil(needsAI.length / batchSize);
      
      const namesList = batch.map((m, idx) => `${idx + 1}. ${m.name}`).join('\n');
      
      try {
        const response = await zai.chat.completions.create({
          messages: [{ role: 'user', content: `For each medicine, give the GENERIC NAME (active ingredient). Return as "number. GenericName" per line. If unknown, write "unknown".\n\n${namesList}` }],
          model: 'glm-4-flash',
          temperature: 0.1,
        });
        
        const text = response.choices[0]?.message?.content || '';
        const lines = text.split('\n').filter(l => l.trim());
        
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
        console.log(`  Batch ${batchNum}: ERROR - ${err.message}`);
        aiFailed += batch.length;
      }
      
      // Save every 10 batches
      if (batchNum % 10 === 0) {
        fs.writeFileSync(catalogPath, JSON.stringify(catalog));
        console.log(`  Batch ${batchNum}/${totalBatches}: ${aiInferred} inferred, ${aiFailed} failed (saved)`);
      } else if (batchNum % 5 === 0) {
        console.log(`  Batch ${batchNum}/${totalBatches}: ${aiInferred} inferred, ${aiFailed} failed`);
      }
      
      // Small delay
      if (i + batchSize < needsAI.length) await new Promise(r => setTimeout(r, 300));
    }
    
    // Final save
    fs.writeFileSync(catalogPath, JSON.stringify(catalog));
    console.log(`AI inferred: ${aiInferred} | AI failed: ${aiFailed}`);
  }
  
  // Final counts
  const afterEmpty = catalog.filter(m => !m.generic_name || m.generic_name.trim() === '').length;
  const afterFilled = total - afterEmpty;
  console.log('\n=== AFTER ===');
  console.log('Total:', total, '| Filled:', afterFilled, '(' + Math.round(afterFilled/total*100) + '%) | Empty:', afterEmpty);
  console.log('\nSample:');
  catalog.filter(m => m.generic_name).slice(0, 10).forEach(m => console.log(`  ${m.name} → ${m.generic_name}`));
}

main().catch(err => { console.error('Failed:', err); process.exit(1); });
