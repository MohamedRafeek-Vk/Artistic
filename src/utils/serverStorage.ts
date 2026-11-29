import fs from 'fs';
import path from 'path';
import { PortfolioData, TemplateType } from '../types/portfolio';
import { SAMPLE_RESUMES } from '../data/sampleResumes';
import { normalizeTemplateId } from '../templates/registry';

const REGISTRY_OBJECT_ID = 'ff808181a09d98f701a19687665e7df9';
const CLOUD_API_BASE = 'https://api.restful-api.dev/objects';

// Server-wide in-memory cache for fast lookups across warm lambdas
declare global {
  // eslint-disable-next-line no-var
  var __artistic_portfolios__: Record<string, PortfolioData> | undefined;
}

if (!globalThis.__artistic_portfolios__) {
  globalThis.__artistic_portfolios__ = {};
}

function getMemoryCache(): Record<string, PortfolioData> {
  if (!globalThis.__artistic_portfolios__) {
    globalThis.__artistic_portfolios__ = {};
  }
  return globalThis.__artistic_portfolios__;
}

function getStorageDirectories(): string[] {
  const dirs: string[] = [];
  try {
    const localDir = path.join(process.cwd(), 'data', 'portfolios');
    dirs.push(localDir);
  } catch {
    // Ignore error
  }

  try {
    // Serverless /tmp directory
    const tmpDir = path.join('/tmp', 'artistic_portfolios');
    dirs.push(tmpDir);
  } catch {
    // Ignore error
  }

  return dirs;
}

function ensureDir(dirPath: string): boolean {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

export function sanitizeSlug(input: string): string {
  if (!input) return 'portfolio';
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'portfolio';
}

/**
 * Persists a portfolio to server memory, local filesystem, and cloud storage.
 */
export async function saveServerPortfolio(data: PortfolioData): Promise<{
  success: boolean;
  slug: string;
  id: string;
  overwritten: boolean;
}> {
  const cleanSlug = sanitizeSlug(data.slug);
  const now = new Date().toISOString();

  // Validate and normalize template ID so it is never corrupt or undefined
  const validatedTemplate = normalizeTemplateId(data.selectedTemplate) || 'modern';

  // Check if exists in any storage
  const existing = await getServerPortfolio(cleanSlug);
  const isOverwritten = !!existing;

  const portfolioId = data.id || existing?.id || `artistic-${cleanSlug}-${Date.now().toString(36)}`;

  const toStore: PortfolioData = {
    ...data,
    id: portfolioId,
    slug: cleanSlug,
    selectedTemplate: validatedTemplate,
    publishedAt: existing?.publishedAt || data.publishedAt || now,
    updatedAt: now
  };

  // 1. Save in memory cache
  const mem = getMemoryCache();
  mem[cleanSlug] = toStore;
  if (toStore.id) {
    mem[toStore.id] = toStore;
  }

  // 2. Save to local filesystem if directory is writable
  const dirs = getStorageDirectories();
  let savedLocally = false;

  for (const dir of dirs) {
    if (ensureDir(dir)) {
      try {
        const filePath = path.join(dir, `${cleanSlug}.json`);
        fs.writeFileSync(filePath, JSON.stringify(toStore, null, 2), 'utf-8');
        savedLocally = true;

        if (toStore.id && toStore.id !== cleanSlug) {
          const idFilePath = path.join(dir, `${toStore.id}.json`);
          fs.writeFileSync(idFilePath, JSON.stringify(toStore, null, 2), 'utf-8');
        }
      } catch (err) {
        // Expected on read-only environments like Vercel process.cwd()
      }
    }
  }

  // 3. Save / Sync to Cloud Persistent Master Registry
  try {
    // Read existing registry map
    let currentRegistry: Record<string, any> = {};
    try {
      const regRes = await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
        cache: 'no-store'
      });
      if (regRes.ok) {
        const regJson = await regRes.json();
        if (regJson && regJson.data) {
          currentRegistry = regJson.data;
        }
      }
    } catch {
      // Ignore read failure and start with existing memory
    }

    // Embed the full portfolio directly in the master registry under the slug
    currentRegistry[cleanSlug] = toStore;

    // Also attempt standalone cloud object creation as a secondary backup
    let cloudId: string | null = null;
    try {
      const cloudRes = await fetch(CLOUD_API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `artistic_${cleanSlug}`,
          data: toStore
        })
      });
      if (cloudRes.ok) {
        const cloudJson = await cloudRes.json();
        if (cloudJson && cloudJson.id) {
          cloudId = cloudJson.id;
          toStore.id = cloudJson.id;
          currentRegistry[`__id_${cleanSlug}`] = cloudJson.id;
        }
      }
    } catch (standaloneErr) {
      // Non-fatal
    }

    // Update the master cloud registry
    await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Artistic Master Registry',
        data: currentRegistry
      })
    });
  } catch (cloudErr) {
    console.warn('Cloud sync warning (portfolio preserved locally & in memory):', cloudErr);
  }

  return {
    success: true,
    slug: cleanSlug,
    id: toStore.id || cleanSlug,
    overwritten: isOverwritten
  };
}

/**
 * Retrieves a portfolio by its slug or cloud ID.
 * Storage checks are strictly prioritized over hardcoded sample fallbacks!
 */
export async function getServerPortfolio(slugOrId: string): Promise<PortfolioData | null> {
  if (!slugOrId) return null;
  const cleanKey = slugOrId.toLowerCase().trim();

  // 1. Check in-memory server cache first
  const mem = getMemoryCache();
  if (mem[cleanKey]) {
    return mem[cleanKey];
  }

  // 2. Check local filesystem in each storage directory
  const dirs = getStorageDirectories();
  for (const dir of dirs) {
    try {
      const filePath = path.join(dir, `${cleanKey}.json`);
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as PortfolioData;
        if (parsed && parsed.slug) {
          parsed.selectedTemplate = normalizeTemplateId(parsed.selectedTemplate) || 'modern';
          mem[cleanKey] = parsed;
          return parsed;
        }
      }
    } catch {
      // Continue checking
    }
  }

  // 3. Check Cloud Storage by Direct ID if key looks like an ID
  if (cleanKey.length > 20 || cleanKey.startsWith('ff80')) {
    try {
      const res = await fetch(`${CLOUD_API_BASE}/${cleanKey}`, {
        cache: 'no-store'
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.data && json.data.slug) {
          const item = json.data as PortfolioData;
          item.selectedTemplate = normalizeTemplateId(item.selectedTemplate) || 'modern';
          mem[cleanKey] = item;
          cacheLocally(item.slug, item);
          return item;
        }
      }
    } catch {
      // Continue
    }
  }

  // 4. Check Cloud Master Registry mapping
  try {
    const regRes = await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
      cache: 'no-store'
    });
    if (regRes.ok) {
      const regJson = await regRes.json();
      if (regJson && regJson.data) {
        const entry = regJson.data[cleanKey];
        if (entry) {
          // If the entry is the full portfolio object
          if (typeof entry === 'object' && entry.slug) {
            const item = entry as PortfolioData;
            item.selectedTemplate = normalizeTemplateId(item.selectedTemplate) || 'modern';
            mem[cleanKey] = item;
            cacheLocally(cleanKey, item);
            return item;
          }
          // If the entry is a cloud ID pointer
          if (typeof entry === 'string') {
            const objRes = await fetch(`${CLOUD_API_BASE}/${entry}`, {
              cache: 'no-store'
            });
            if (objRes.ok) {
              const objJson = await objRes.json();
              if (objJson && objJson.data && objJson.data.slug) {
                const item = objJson.data as PortfolioData;
                item.selectedTemplate = normalizeTemplateId(item.selectedTemplate) || 'modern';
                mem[cleanKey] = item;
                cacheLocally(cleanKey, item);
                return item;
              }
            }
          }
        }

        // Also check if an ID was mapped
        const mappedId = regJson.data[`__id_${cleanKey}`];
        if (mappedId && typeof mappedId === 'string') {
          const objRes = await fetch(`${CLOUD_API_BASE}/${mappedId}`, {
            cache: 'no-store'
          });
          if (objRes.ok) {
            const objJson = await objRes.json();
            if (objJson && objJson.data && objJson.data.slug) {
              const item = objJson.data as PortfolioData;
              item.selectedTemplate = normalizeTemplateId(item.selectedTemplate) || 'modern';
              mem[cleanKey] = item;
              cacheLocally(cleanKey, item);
              return item;
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn('Cloud retrieval warning:', err);
  }

  // 5. Only IF completely not found anywhere in storage, fallback to default sample routes
  if (cleanKey === 'rafeek') {
    const s = SAMPLE_RESUMES.softwareEngineer;
    return {
      id: 'sample-rafeek',
      slug: 'rafeek',
      name: s.name || 'Mohamed Rafeek',
      profession: s.profession || 'Senior Full Stack & AI Engineer',
      summary: s.summary || '',
      email: s.email || '',
      phone: s.phone || '',
      location: s.location || '',
      skills: s.skills || [],
      technicalSkills: s.skills || [],
      softSkills: [],
      experience: s.experience || [],
      education: s.education || [],
      projects: s.projects || [],
      certifications: s.certifications || [],
      socialLinks: s.socialLinks || {},
      selectedTemplate: 'modern',
      publishedAt: '2024-01-01T00:00:00.000Z'
    };
  }

  if (cleanKey === 'elena') {
    const s = SAMPLE_RESUMES.productDesigner;
    return {
      id: 'sample-elena',
      slug: 'elena',
      name: s.name || 'Elena Rostova',
      profession: s.profession || 'Principal Product & UX Designer',
      summary: s.summary || '',
      email: s.email || '',
      phone: s.phone || '',
      location: s.location || '',
      skills: s.skills || [],
      technicalSkills: s.skills || [],
      softSkills: [],
      experience: s.experience || [],
      education: s.education || [],
      projects: s.projects || [],
      certifications: s.certifications || [],
      socialLinks: s.socialLinks || {},
      selectedTemplate: 'creative',
      publishedAt: '2024-01-01T00:00:00.000Z'
    };
  }

  return null;
}

function cacheLocally(slug: string, data: PortfolioData): void {
  const dirs = getStorageDirectories();
  for (const dir of dirs) {
    if (ensureDir(dir)) {
      try {
        fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(data, null, 2), 'utf-8');
        break;
      } catch {
        // Ignore
      }
    }
  }
}

export async function getAllServerPortfolios(): Promise<PortfolioData[]> {
  const portfolios: Record<string, PortfolioData> = {};

  // 1. From memory
  const mem = getMemoryCache();
  for (const [k, v] of Object.entries(mem)) {
    if (v && v.slug) {
      portfolios[v.slug] = v;
    }
  }

  // 2. From local filesystem
  const dirs = getStorageDirectories();
  for (const dir of dirs) {
    try {
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        for (const file of files) {
          if (file.endsWith('.json')) {
            try {
              const content = fs.readFileSync(path.join(dir, file), 'utf-8');
              const item = JSON.parse(content) as PortfolioData;
              if (item && item.slug && !portfolios[item.slug]) {
                item.selectedTemplate = normalizeTemplateId(item.selectedTemplate) || 'modern';
                portfolios[item.slug] = item;
              }
            } catch {
              // Ignore single file parse errors
            }
          }
        }
      }
    } catch {
      // Ignore directory read errors
    }
  }

  // 3. From Cloud Registry
  try {
    const regRes = await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
      cache: 'no-store'
    });
    if (regRes.ok) {
      const regJson = await regRes.json();
      if (regJson && regJson.data) {
        for (const [slug, val] of Object.entries(regJson.data)) {
          if (!slug.startsWith('__id_') && typeof val === 'object' && (val as any).slug) {
            const p = val as PortfolioData;
            p.selectedTemplate = normalizeTemplateId(p.selectedTemplate) || 'modern';
            if (!portfolios[p.slug]) {
              portfolios[p.slug] = p;
            }
          }
        }
      }
    }
  } catch {
    // Non-fatal
  }

  return Object.values(portfolios);
}

export async function deleteServerPortfolio(slug: string): Promise<boolean> {
  const cleanSlug = sanitizeSlug(slug);

  // 1. Memory
  const mem = getMemoryCache();
  delete mem[cleanSlug];

  // 2. Local filesystem
  const dirs = getStorageDirectories();
  for (const dir of dirs) {
    try {
      const filePath = path.join(dir, `${cleanSlug}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch {
      // Ignore
    }
  }

  // 3. Cloud Registry
  try {
    const regRes = await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
      cache: 'no-store'
    });
    if (regRes.ok) {
      const regJson = await regRes.json();
      if (regJson && regJson.data && regJson.data[cleanSlug]) {
        delete regJson.data[cleanSlug];
        delete regJson.data[`__id_${cleanSlug}`];
        await fetch(`${CLOUD_API_BASE}/${REGISTRY_OBJECT_ID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Artistic Master Registry',
            data: regJson.data
          })
        });
      }
    }
  } catch {
    // Non-fatal
  }

  return true;
}
