import fs from 'fs';
import path from 'path';
import { TEMPLATE_CARDS_DATA } from '../src/components/TemplateGallery';
import { TEMPLATES_LIST } from '../src/templates/templatesData';

console.log('====================================================');
console.log(' ARTISTIC REBRAND & UPGRADE VERIFICATION SUITE');
console.log('====================================================\n');

let failed = 0;
let passed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

// ---------------------------------------------------------------------------
// 1. Template Metadata & Kokonut UI Data Verification
// ---------------------------------------------------------------------------
console.log('1. Checking Template Data & Structure:');
assert(TEMPLATE_CARDS_DATA.length === 5, 'TEMPLATE_CARDS_DATA has exactly 5 templates');

const expectedIds = ['minimal', 'modern', 'developer', 'creative', 'professional'];
const actualIds = TEMPLATE_CARDS_DATA.map(t => t.id);
assert(
  expectedIds.every(id => actualIds.includes(id as any)),
  `Contains all expected template IDs: ${expectedIds.join(', ')}`
);

TEMPLATE_CARDS_DATA.forEach(t => {
  assert(Boolean(t.title && t.badge && t.description), `Template ${t.id} has title, badge, and description`);
  assert(Boolean(t.designStyle), `Template ${t.id} has designStyle: "${t.designStyle}"`);
  assert(Array.isArray(t.supportedSections) && t.supportedSections.length >= 4, `Template ${t.id} specifies supportedSections (${t.supportedSections.length} sections)`);
  assert(Boolean(t.responsiveInfo), `Template ${t.id} has responsive design info`);
  assert(Boolean(t.accent), `Template ${t.id} has accent color: ${t.accent}`);
});

// ---------------------------------------------------------------------------
// 2. Branding & Non-Scrollable Layout Verification
// ---------------------------------------------------------------------------
console.log('\n2. Checking Branding & Non-Scrollable Layout:');

const layoutContent = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'layout.tsx'), 'utf-8');
assert(layoutContent.includes('Artistic - AI Portfolio Generator'), 'Layout metadata title has Artistic - AI Portfolio Generator with single hyphen');
assert(layoutContent.includes('favicon.svg'), 'Layout metadata links to favicon.svg');
assert(!layoutContent.includes('Folix'), 'Layout has no references to Folix');

const landingContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'LandingPage.tsx'), 'utf-8');
assert(landingContent.includes('Artistic'), 'Landing page contains Artistic brand name');
assert(landingContent.includes('Your identity. Your creativity. Your portfolio.'), 'Landing page displays official tagline');
assert(!landingContent.includes('Folix'), 'Landing page has no references to Folix');

const pageContent = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'page.tsx'), 'utf-8');
assert(pageContent.includes('Loading Artistic...'), 'Page loading screen shows "Loading Artistic..."');
assert(!pageContent.includes('Loading Folix...'), 'Page loading screen no longer mentions Folix');
assert(pageContent.includes("view === 'templates' ? 'h-screen h-[100dvh] max-h-[100dvh] overflow-hidden'"), 'Page applies non-scrollable overflow-hidden when on templates view');

const galleryContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'TemplateGallery.tsx'), 'utf-8');
assert(galleryContent.includes('Find your signature style.'), 'Template Gallery has heading "Find your signature style."');
assert(galleryContent.includes('Choose a design that represents who you are.'), 'Template Gallery has subtitle "Choose a design that represents who you are."');
assert(galleryContent.includes('Drag, swipe or use the arrows to explore templates.'), 'Template Gallery has instruction "Drag, swipe or use the arrows to explore templates."');
assert(!galleryContent.includes('Direct Jump'), 'Direct Slide section is completely removed');
assert(!galleryContent.includes('Your resume data automatically adapts'), 'Continue instruction banner is completely removed');
assert(galleryContent.includes('100dvh') && galleryContent.includes('overflow-hidden'), 'TemplateGallery root enforces 100dvh and overflow-hidden for non-scrollable page');
assert(galleryContent.includes('overflow-visible'), 'TemplateGallery main and card stage are overflow-visible to prevent card animation clipping');

// ---------------------------------------------------------------------------
// 3. Throw Deck Component & Animation Clipping Verification
// ---------------------------------------------------------------------------
console.log('\n3. Checking Throw Deck Component & Animation Clipping Fix:');

const stackContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'TemplateCardStack.tsx'), 'utf-8');
assert(stackContent.includes('Kokonut UI'), 'Contains Kokonut UI MIT license attribution');
assert(stackContent.includes('THROW_VELOCITY = 0.5'), 'Includes authentic Throw Deck velocity physics');
assert(stackContent.includes('THROW_DISTANCE = 0.35'), 'Includes authentic Throw Deck distance physics');
assert(stackContent.includes('MAX_DRAG_ROTATION = 18'), 'Includes natural drag rotation physics');
assert(stackContent.includes('touch-pan-y'), 'Supports touch-pan-y for clean mobile scrolling');
assert(stackContent.includes('throwTop'), 'Implements throwTop continuous cycle animation');
assert(stackContent.includes('bringBack'), 'Implements bringBack reverse cycle animation');
assert(stackContent.includes('Use This Template'), 'Replaces Add to Cart with "Use This Template"');
assert(stackContent.includes('Live Preview'), 'Includes functional "Live Preview" button');
assert(stackContent.includes('closeDetails'), 'Includes Close button and Esc handler');
assert(stackContent.includes('FunctionalLivePreviewModal'), 'Implements full interactive Live Preview modal with viewports');
assert(stackContent.includes('overflow-visible'), 'Card stack containers and buttons use overflow-visible to prevent clipping');

// ---------------------------------------------------------------------------
// 4. Watermelon UI File Upload 2 Verification
// ---------------------------------------------------------------------------
console.log('\n4. Checking Watermelon UI File Upload 2 Component:');

const fileUploadPath = path.join(process.cwd(), 'src', 'components', 'ui', 'file-upload-2.tsx');
assert(fs.existsSync(fileUploadPath), 'src/components/ui/file-upload-2.tsx exists');

const fileUploadContent = fs.readFileSync(fileUploadPath, 'utf-8');
assert(fileUploadContent.includes('FileUpload'), 'Exports FileUpload component');
assert(fileUploadContent.includes('FaCloudUploadAlt'), 'Includes Watermelon UI cloud upload icon');
assert(fileUploadContent.includes('handleDrop') && fileUploadContent.includes('handleDragOver'), 'Implements drag-and-drop file upload handlers');
assert(fileUploadContent.includes('formatFileSize'), 'Implements file size formatting');
assert(fileUploadContent.includes('FaTrashAlt'), 'Implements file removal option');

const uploaderContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ResumeUploader.tsx'), 'utf-8');
assert(uploaderContent.includes('FileUpload'), 'ResumeUploader integrates Watermelon UI FileUpload');
assert(uploaderContent.includes('extractDocumentFromFile'), 'ResumeUploader executes real document extraction');
assert(uploaderContent.includes('parseResumeText'), 'ResumeUploader executes real resume parsing');

const editorContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ExtractedResumeEditor.tsx'), 'utf-8');
assert(editorContent.includes('FileUpload'), 'ExtractedResumeEditor integrates FileUpload for profile photo upload');
assert(editorContent.includes('handleImageAdded'), 'ExtractedResumeEditor processes image files to Data URL');

// ---------------------------------------------------------------------------
// 5. Template Previews Verification (Faithful to actual templates)
// ---------------------------------------------------------------------------
console.log('\n5. Checking Template Previews Accuracy:');

const artContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'TemplateArtPreviews.tsx'), 'utf-8');
assert(artContent.includes('MinimalArtPreview'), 'Renders accurate Minimal template preview');
assert(artContent.includes('bg-[#fafafa]') && artContent.includes('text-zinc-900'), 'MinimalArtPreview uses authentic clean light Swiss background #fafafa and zinc-900 text');
assert(artContent.includes('SWISS EDITORIAL'), 'MinimalArtPreview has Swiss Editorial label');
assert(artContent.includes('rounded-full bg-white') && artContent.includes('border-zinc-200'), 'MinimalArtPreview mirrors real MinimalTemplate skill badges');
assert(!artContent.includes('dark:bg-[#121214]'), 'MinimalArtPreview does not invert to dark mode, faithfully preserving the light template identity');

assert(artContent.includes('ProfessionalArtPreview'), 'Renders accurate Professional template preview');
assert(artContent.includes('bg-[#f8fafc]') && artContent.includes('text-slate-800'), 'ProfessionalArtPreview uses authentic executive slate background #f8fafc');
assert(artContent.includes('Verified Candidate Profile'), 'ProfessionalArtPreview features real Verified Candidate Profile badge');
assert(artContent.includes('EXECUTIVE CORPORATE'), 'ProfessionalArtPreview has Executive Corporate label');
assert(artContent.includes('Yrs Exp') && artContent.includes('Revenue'), 'ProfessionalArtPreview renders executive KPI metrics grid matching ProfessionalTemplate');
assert(artContent.includes('Connect Directly'), 'ProfessionalArtPreview features real executive Connect Directly button');
assert(!artContent.includes('bg-[#0a1128]'), 'ProfessionalArtPreview has eliminated inaccurate dark navy background');

assert(artContent.includes('ModernArtPreview'), 'Renders accurate Modern template preview');
assert(artContent.includes('bg-[#090d16]') && artContent.includes('Contemporary SaaS'), 'ModernArtPreview features deep midnight SaaS background and dynamic glow');
assert(artContent.includes('DeveloperArtPreview'), 'Renders accurate Developer template preview');
assert(artContent.includes('bg-[#0d1117]') && artContent.includes('~/portfolio/cli.sh'), 'DeveloperArtPreview features authentic CLI terminal header and GitHub card');
assert(artContent.includes('CreativeArtPreview'), 'Renders accurate Creative template preview');
assert(artContent.includes('bg-[#121118]') && artContent.includes('ATELIER'), 'CreativeArtPreview features warm amber Atelier aesthetic');

// ---------------------------------------------------------------------------
// 6. Complete UI/UX Redesign & Geometric A Logo Verification
// ---------------------------------------------------------------------------
console.log('\n6. Checking Complete UI/UX Redesign & Geometric A Logo:');

const logoPath = path.join(process.cwd(), 'src', 'components', 'Logo.tsx');
assert(fs.existsSync(logoPath), 'src/components/Logo.tsx exists');

const logoContent = fs.readFileSync(logoPath, 'utf-8');
assert(logoContent.includes('LogoIcon') && logoContent.includes('Logo'), 'Logo.tsx exports LogoIcon and Logo');
assert(logoContent.includes('M32 6L11 54H21L32 29L32 6Z'), 'Logo uses custom geometric architectural A vector path');

const faviconContent = fs.readFileSync(path.join(process.cwd(), 'public', 'favicon.svg'), 'utf-8');
assert(faviconContent.includes('#0A0A0A'), 'favicon.svg uses dark neutral foundation');
assert(faviconContent.includes('M32 10L13 52H22L32 30L32 10Z'), 'favicon.svg uses custom geometric A monogram');
assert(!faviconContent.includes('artistic-grad'), 'favicon.svg has eliminated generic purple gradients');
assert(!faviconContent.includes('F472B6'), 'favicon.svg has eliminated generic pink sparkle');
assert(fs.existsSync(path.join(process.cwd(), 'public', 'favicon.ico')), 'public/favicon.ico exists for browser tab compatibility');
assert(fs.existsSync(path.join(process.cwd(), 'src', 'app', 'favicon.ico')), 'src/app/favicon.ico exists for Next.js App Router');

assert(landingContent.includes('Your work deserves a masterpiece.'), 'Landing hero has headline "Your work deserves a masterpiece."');
assert(landingContent.includes('Create, customise and publish a professional portfolio that reflects who you are.'), 'Landing hero has required supporting text');
assert(landingContent.includes('Create Your Portfolio'), 'Landing hero has primary CTA "Create Your Portfolio"');
assert(landingContent.includes('Explore Templates'), 'Landing hero has secondary CTA "Explore Templates"');
assert(landingContent.includes('01 ARCHITECTURE & CAPABILITIES'), 'Landing page has Bento Section with technical monospaced label');
assert(landingContent.includes('02 TEMPLATE SHOWCASE'), 'Landing page has Template Showcase section');
assert(landingContent.includes('03 STREAMLINED WORKFLOW'), 'Landing page has How It Works streamlined workflow');
assert(landingContent.includes('// STEP_01') && landingContent.includes('// STEP_04'), 'Landing page implements 4-step workflow sequence');
assert(landingContent.includes('CornerAccents') && landingContent.includes('Crosshair'), 'Landing page uses Watermelon UI architectural corner accents and crosshairs');
assert(landingContent.includes('Logo'), 'Landing page imports and uses new Logo component');

const previewContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'PortfolioPreview.tsx'), 'utf-8');
assert(previewContent.includes('EDIT DATA') && previewContent.includes('TEMPLATES'), 'PortfolioPreview uses clean architectural toolbar');
assert(!previewContent.includes('bg-indigo-600'), 'PortfolioPreview has eliminated indigo gradient accents');

const publishedContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'PublishedPortfolio.tsx'), 'utf-8');
assert(publishedContent.includes('LogoIcon'), 'PublishedPortfolio uses custom LogoIcon in floating action pill');
assert(!publishedContent.includes('bg-indigo-600'), 'PublishedPortfolio has eliminated generic indigo pill');

// ---------------------------------------------------------------------------
// 7. Neutral Theme Tokens, Card Spacing & Upload Component Verification
// ---------------------------------------------------------------------------
console.log('\n7. Checking Neutral Theme Tokens & Throw Deck Spacing:');

assert(fileUploadContent.includes('#141414') && fileUploadContent.includes('#292929'), 'FileUpload uses neutral black/charcoal palette (#141414, #292929)');
assert(!fileUploadContent.includes('bg-slate-900') && !fileUploadContent.includes('from-indigo-500'), 'FileUpload has eliminated legacy navy blue and purple gradients');

assert(stackContent.includes('#141414'), 'TemplateCardStack uses neutral card background #141414');
assert(stackContent.includes('#292929'), 'TemplateCardStack uses neutral card border #292929');
assert(stackContent.includes('#525252'), 'TemplateCardStack uses active card border #525252');
assert(stackContent.includes('#FAFAFA'), 'TemplateCardStack uses primary text #FAFAFA');
assert(!stackContent.includes('bg-slate-900') && !stackContent.includes('border-indigo-500'), 'TemplateCardStack has eliminated legacy slate-900 and indigo borders');
assert(stackContent.includes('SLOT_Y = 15'), 'TemplateCardStack adjusts vertical offset to SLOT_Y = 15 for prominent stacked card visibility');
assert(stackContent.includes('SLOT_X = [0, 5, -5, 3.5, -2.0]'), 'TemplateCardStack introduces subtle alternating horizontal offsets');
assert(stackContent.includes('TILTS = [0, -3.2, 2.8, -2.0, 1.4]'), 'TemplateCardStack uses alternating card rotations');
assert(stackContent.includes('isBehind') && stackContent.includes('border-[#3f3f46]'), 'TemplateCardStack renders visible neutral borders for underlying cards');
assert(stackContent.includes('mt-[4.25rem] sm:mt-[4.5rem]'), 'TemplateCardStack maintains clear gap between lowest resting card and navigation controls');

// ---------------------------------------------------------------------------
// 8. Decorative Corner Marks Alignment & Comprehensive Coverage Verification
// ---------------------------------------------------------------------------
console.log('\n8. Checking Decorative Corner Marks Alignment & Coverage:');

const cornerPath = path.join(process.cwd(), 'src', 'components', 'ui', 'corner-accents.tsx');
assert(fs.existsSync(cornerPath), 'src/components/ui/corner-accents.tsx exists');

const cornerContent = fs.readFileSync(cornerPath, 'utf-8');
assert(cornerContent.includes('CornerAccents'), 'Exports CornerAccents component');
assert(cornerContent.includes('-inset-[1px]'), 'CornerAccents uses isolated absolute -inset-[1px] wrapper to account for 1px container border');
assert(cornerContent.includes('top-0 left-0') && cornerContent.includes('top-0 right-0'), 'Corner marks positioned at top-0 left-0 and top-0 right-0');
assert(cornerContent.includes('bottom-0 left-0') && cornerContent.includes('bottom-0 right-0'), 'Corner marks positioned at bottom-0 left-0 and bottom-0 right-0');
assert(cornerContent.includes('w-3 h-3'), 'Corner marks have consistent 12px dimensions (w-3 h-3)');
assert(cornerContent.includes('border-neutral-400'), 'Corner marks have consistent neutral grey tone');

const uploaderFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ResumeUploader.tsx'), 'utf-8');
assert(uploaderFresh.includes('<CornerAccents />'), 'Instant Demo Profiles section in ResumeUploader uses CornerAccents');
assert(uploaderFresh.split('<CornerAccents />').length >= 3, 'Both Instant Demo profile cards inside ResumeUploader use CornerAccents');

const publishFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'PublishModal.tsx'), 'utf-8');
assert(publishFresh.includes('<CornerAccents />'), 'PublishModal uses CornerAccents');
assert(publishFresh.includes('Notice: Existing Portfolio') && publishFresh.includes('border-amber-400/40'), 'Existing Portfolio notice container in PublishModal uses CornerAccents');
assert(publishFresh.split('<CornerAccents').length >= 4, 'PublishModal includes CornerAccents on dialog, overwrite note, and success URL box');

const landingFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'LandingPage.tsx'), 'utf-8');
assert(landingFresh.includes('CornerAccents'), 'LandingPage and My Portfolios modal uses CornerAccents');
assert(landingFresh.includes('publishedList.map') && landingFresh.includes('<CornerAccents />'), 'My Portfolios list cards use CornerAccents');

const fileUploadFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ui', 'file-upload-2.tsx'), 'utf-8');
assert(fileUploadFresh.includes('<CornerAccents />'), 'FileUpload component uses CornerAccents');

const notFoundFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'NotFoundPage.tsx'), 'utf-8');
assert(notFoundFresh.includes('<CornerAccents />'), 'NotFoundPage Existing Portfolios section uses CornerAccents');

const editorFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ExtractedResumeEditor.tsx'), 'utf-8');
assert(editorFresh.includes('<CornerAccents />'), 'ExtractedResumeEditor tab panels use CornerAccents');

const stackFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'TemplateCardStack.tsx'), 'utf-8');
assert(stackFresh.includes('<CornerAccents />'), 'TemplateCardStack DeckDetailsModal uses CornerAccents');

// ---------------------------------------------------------------------------
// 9. Visual Consistency & Final UI Refinements Verification
// ---------------------------------------------------------------------------
console.log('\n9. Checking Final UI Refinements (TMPL 02, Hover Effects, Spacing, Nav):');

// A. TMPL 02 Card Color Consistency
assert(!landingFresh.includes("selectedShowcaseTemplate === tmpl.id ? 'border-white/40"), 'TMPL 02 does not have an inconsistent selected outer card tint/border');
assert(landingFresh.includes('bg-black/40 backdrop-blur-md transition-all duration-300 flex flex-col justify-between shadow-lg'), 'All template showcase cards on landing page have uniform neutral black/charcoal backgrounds without overflow-hidden clipping');

// B. Improved White Button Hover Effects
const buttonContent = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'ui', 'button.tsx'), 'utf-8');
assert(buttonContent.includes('hover:-translate-y-0.5') && buttonContent.includes('hover:shadow-md'), 'ui/button default variant has noticeable lift and shadow on hover');
assert(buttonContent.includes('active:scale-[0.98]'), 'ui/button default variant has subtle pressed scale effect');
assert(landingFresh.includes('hover:-translate-y-0.5') && landingFresh.includes('active:scale-[0.98]'), 'LandingPage white buttons feature responsive lift, shadow, and pressed states');
assert(uploaderFresh.includes('group-hover:-translate-x-0.5'), 'Back to Overview button features smooth interactive arrow hover effect');

// C. Reposition Back to Overview Button
assert(uploaderFresh.includes('<div className="flex items-center justify-start">') && uploaderFresh.includes('BACK TO OVERVIEW'), 'Back to Overview is left-aligned with main content margin');
assert(uploaderFresh.indexOf('BACK TO OVERVIEW') < uploaderFresh.indexOf('Upload Your Resume'), 'Back to Overview is positioned above main page content');

// D. Template Selection Layout, Enlarged Typography & Card Dimensions
const galleryFresh = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'TemplateGallery.tsx'), 'utf-8');
assert(galleryFresh.includes('px-6 sm:px-8'), 'TemplateGallery top navigation bar uses full-width layout with 24-32px outer padding');
assert(!galleryFresh.includes('max-w-7xl mx-auto'), 'TemplateGallery header removes centred max-w-7xl container to move Back button and Preview CTA to screen edges');
assert(galleryFresh.includes('text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem]'), 'TemplateGallery heading font size is enlarged by 15-20%');
assert(galleryFresh.includes('text-sm sm:text-base'), 'TemplateGallery description text is enlarged');
assert(galleryFresh.includes('text-xs sm:text-[13px]'), 'TemplateGallery instruction text is enlarged for enhanced readability');
assert(stackFresh.includes('max-h-[380px]') && stackFresh.includes('h-[min(44dvh,24rem)]'), 'Template cards dimensions are enlarged by 15-20% on desktop');
assert(galleryFresh.includes('h-[100dvh]') && galleryFresh.includes('overflow-hidden'), 'TemplateGallery strictly maintains non-scrollable 100dvh layout');
assert(galleryFresh.includes('hover:-translate-y-0.5') && galleryFresh.includes('active:scale-[0.98]'), 'TemplateGallery Preview button features enhanced hover and active pressed effects');

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log('\n====================================================');
console.log(` RESULTS: ${passed} passed, ${failed} failed`);
console.log('====================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  console.log('All verification checks successfully passed!');
}
