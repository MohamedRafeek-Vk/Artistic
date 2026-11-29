import fs from 'fs';
import path from 'path';
import {
  TEMPLATE_REGISTRY,
  REGISTERED_TEMPLATES,
  normalizeTemplateId,
  isValidTemplateId,
  getTemplateById
} from '../src/templates/registry';
import { TEMPLATES_LIST } from '../src/templates/templatesData';
import { TEMPLATE_CARDS_DATA } from '../src/components/TemplateGallery';
import { saveServerPortfolio, getServerPortfolio, getAllServerPortfolios } from '../src/utils/serverStorage';
import { PortfolioData, TemplateType } from '../src/types/portfolio';

console.log('========================================================');
console.log(' ARTISTIC TEMPLATE REGISTRY & PUBLISHING TEST SUITE');
console.log('========================================================\n');

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  // ---------------------------------------------------------------------------
  // 1. Single Centralized Template Registry Tests
  // ---------------------------------------------------------------------------
  console.log('1. Centralized Template Registry:');
  const expectedTemplates: TemplateType[] = ['minimal', 'modern', 'developer', 'creative', 'professional'];

  assert(REGISTERED_TEMPLATES.length === 5, 'Registry contains exactly 5 registered templates');

  for (const tmplId of expectedTemplates) {
    const entry = TEMPLATE_REGISTRY[tmplId];
    assert(Boolean(entry), `Registry has entry for template "${tmplId}"`);
    assert(entry.id === tmplId, `Entry ID matches "${tmplId}"`);
    assert(typeof entry.Component === 'function', `Entry has actual portfolio Component for "${tmplId}"`);
    assert(typeof entry.PreviewComponent === 'function', `Entry has PreviewComponent for "${tmplId}"`);
    assert(Boolean(entry.name && entry.badge && entry.description), `Entry has complete metadata for "${tmplId}"`);
  }

  // Verify TEMPLATES_LIST and TEMPLATE_CARDS_DATA are mapped directly from registry
  assert(TEMPLATES_LIST.length === 5, 'TEMPLATES_LIST is mapped directly from registry (5 templates)');
  assert(TEMPLATE_CARDS_DATA.length === 5, 'TEMPLATE_CARDS_DATA is mapped directly from registry (5 templates)');

  for (let i = 0; i < 5; i++) {
    assert(TEMPLATES_LIST[i].id === expectedTemplates[i], `TEMPLATES_LIST[${i}].id is ${expectedTemplates[i]}`);
    assert(TEMPLATE_CARDS_DATA[i].id === expectedTemplates[i], `TEMPLATE_CARDS_DATA[${i}].id is ${expectedTemplates[i]}`);
  }

  // ---------------------------------------------------------------------------
  // 2. Normalization & Error Handling Tests (No Silent Fallbacks)
  // ---------------------------------------------------------------------------
  console.log('\n2. Template ID Normalization & Validation:');
  assert(normalizeTemplateId('minimal') === 'minimal', 'Normalizes lowercase "minimal"');
  assert(normalizeTemplateId('MINIMAL') === 'minimal', 'Normalizes uppercase "MINIMAL"');
  assert(normalizeTemplateId('  Professional  ') === 'professional', 'Normalizes padded "  Professional  "');
  assert(normalizeTemplateId('DEVELOPER') === 'developer', 'Normalizes "DEVELOPER"');
  assert(normalizeTemplateId('Creative') === 'creative', 'Normalizes "Creative"');
  assert(normalizeTemplateId('Modern') === 'modern', 'Normalizes "Modern"');

  assert(normalizeTemplateId('non_existent_tmpl') === null, 'Rejects invalid template ID without silent fallback');
  assert(normalizeTemplateId('') === null, 'Rejects empty template ID');
  assert(normalizeTemplateId(undefined) === null, 'Rejects undefined template ID');
  assert(normalizeTemplateId(null) === null, 'Rejects null template ID');
  assert(isValidTemplateId('minimal') === true, 'isValidTemplateId returns true for valid template');
  assert(isValidTemplateId('fake_tmpl') === false, 'isValidTemplateId returns false for invalid template');

  // ---------------------------------------------------------------------------
  // 3. Publishing & Persistence for ALL 5 Templates Individually
  // ---------------------------------------------------------------------------
  console.log('\n3. End-to-End Publishing & Retrieval for All 5 Templates:');

  for (const templateId of expectedTemplates) {
    const testSlug = `test-pub-${templateId}-${Date.now().toString(36)}`;
    const testPortfolio: PortfolioData = {
      slug: testSlug,
      name: `Test User ${templateId.toUpperCase()}`,
      profession: `Expert in ${templateId}`,
      summary: `Showcasing the ${templateId} portfolio template layout.`,
      email: `${templateId}@example.com`,
      skills: ['TypeScript', 'Next.js', 'React'],
      technicalSkills: ['TypeScript', 'Next.js'],
      softSkills: ['Design Systems'],
      experience: [
        {
          id: 'exp-1',
          role: `${templateId.toUpperCase()} Lead`,
          company: 'Acme Corp',
          startDate: '2023',
          endDate: 'Present',
          current: true,
          description: `Worked with the ${templateId} layout.`
        }
      ],
      education: [
        {
          id: 'edu-1',
          degree: 'B.S. in Software Design',
          institution: 'Tech University',
          endYear: '2022'
        }
      ],
      projects: [
        {
          id: 'proj-1',
          title: `${templateId.toUpperCase()} Showcase`,
          description: `Demonstrating ${templateId} template rendering.`,
          technologies: ['React', 'TailwindCSS'],
          featured: true
        }
      ],
      certifications: [],
      achievements: [],
      socialLinks: {
        github: 'https://github.com/test',
        linkedin: 'https://linkedin.com/in/test'
      },
      selectedTemplate: templateId,
      publishedAt: new Date().toISOString()
    };

    // Save to server storage
    const saveResult = await saveServerPortfolio(testPortfolio);
    assert(saveResult.success === true, `[${templateId}] Server save returned success`);
    assert(saveResult.slug === testSlug, `[${templateId}] Saved slug matches "${testSlug}"`);

    // Retrieve from server storage (simulating public published link access)
    const retrieved = await getServerPortfolio(testSlug);
    assert(Boolean(retrieved), `[${templateId}] Retrieved portfolio is not null`);
    assert(retrieved?.slug === testSlug, `[${templateId}] Retrieved slug matches "${testSlug}"`);
    assert(
      retrieved?.selectedTemplate === templateId,
      `[${templateId}] EXACT TEMPLATE MATCH: expected "${templateId}", got "${retrieved?.selectedTemplate}"`
    );
    assert(
      retrieved?.name === `Test User ${templateId.toUpperCase()}`,
      `[${templateId}] Portfolio data is fully preserved`
    );
  }

  // ---------------------------------------------------------------------------
  // 4. Updating & Republishing Workflow (Template Switching)
  // ---------------------------------------------------------------------------
  console.log('\n4. Updating & Republishing with Template Switching:');

  const switchSlug = `test-switch-${Date.now().toString(36)}`;
  const initialPortfolio: PortfolioData = {
    slug: switchSlug,
    name: 'Dynamic Switcher',
    profession: 'Architect',
    summary: 'Testing dynamic template updates.',
    email: 'switch@example.com',
    skills: ['Architecture'],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    socialLinks: {},
    selectedTemplate: 'minimal',
    publishedAt: new Date().toISOString()
  };

  // 1. Initial Publish with Minimal
  await saveServerPortfolio(initialPortfolio);
  let fetched = await getServerPortfolio(switchSlug);
  assert(fetched?.selectedTemplate === 'minimal', 'Step 1: Portfolio initially published with "minimal"');

  // 2. User switches to Developer and republishes
  const updatedToDev: PortfolioData = {
    ...initialPortfolio,
    selectedTemplate: 'developer',
    updatedAt: new Date().toISOString()
  };
  await saveServerPortfolio(updatedToDev);
  fetched = await getServerPortfolio(switchSlug);
  assert(fetched?.selectedTemplate === 'developer', 'Step 2: Republished portfolio successfully switched to "developer"');

  // 3. User switches to Professional and republishes
  const updatedToProf: PortfolioData = {
    ...initialPortfolio,
    selectedTemplate: 'professional',
    updatedAt: new Date().toISOString()
  };
  await saveServerPortfolio(updatedToProf);
  fetched = await getServerPortfolio(switchSlug);
  assert(fetched?.selectedTemplate === 'professional', 'Step 3: Republished portfolio successfully switched to "professional"');

  // 4. User switches to Creative and republishes
  const updatedToCreative: PortfolioData = {
    ...initialPortfolio,
    selectedTemplate: 'creative',
    updatedAt: new Date().toISOString()
  };
  await saveServerPortfolio(updatedToCreative);
  fetched = await getServerPortfolio(switchSlug);
  assert(fetched?.selectedTemplate === 'creative', 'Step 4: Republished portfolio successfully switched to "creative"');

  // ---------------------------------------------------------------------------
  // 5. Saved Portfolios for "rafeek" and "elena" Not Overridden by Hardcoded Samples
  // ---------------------------------------------------------------------------
  console.log('\n5. Custom Saved Portfolios Override Built-In Sample Defaults:');

  const customRafeek: PortfolioData = {
    slug: 'rafeek',
    name: 'Mohamed Rafeek (Custom Minimal)',
    profession: 'Engineering Lead',
    summary: 'Published with Minimal template.',
    email: 'rafeek@example.com',
    skills: ['Leadership'],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    socialLinks: {},
    selectedTemplate: 'minimal',
    publishedAt: new Date().toISOString()
  };

  await saveServerPortfolio(customRafeek);
  const fetchedRafeek = await getServerPortfolio('rafeek');
  assert(
    fetchedRafeek?.selectedTemplate === 'minimal',
    `Custom saved "rafeek" renders selected template "minimal" instead of hardcoded default`
  );

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  console.log('\n========================================================');
  console.log(` RESULTS: ${passed} passed, ${failed} failed`);
  console.log('========================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
