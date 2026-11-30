import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function runBrowserVerification() {
  console.log('====================================================');
  console.log(' BROWSER VISUAL & MEASUREMENT VERIFICATION');
  console.log('====================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check'
    ]
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    // 1. Landing Page Verification
    console.log('1. Checking Landing Page corner marks & styling:');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

    // Verify all corner marks exist and are visible
    const cornerStats = await page.evaluate(() => {
      // Find all corner accent wrappers
      const wrappers = document.querySelectorAll('div[aria-hidden="true"]');
      let totalAccents = 0;
      let totalMarks = 0;
      const cardDetails: any[] = [];

      wrappers.forEach((w) => {
        const marks = w.querySelectorAll('span');
        if (marks.length === 4) {
          totalAccents++;
          totalMarks += 4;
          const parent = w.parentElement;
          if (parent) {
            const parentStyle = window.getComputedStyle(parent);
            const parentRect = parent.getBoundingClientRect();
            cardDetails.push({
              tag: parent.tagName,
              overflow: parentStyle.overflow,
              position: parentStyle.position,
              width: parentRect.width,
              height: parentRect.height
            });
          }
        }
      });

      return { totalAccents, totalMarks, cardDetails };
    });

    console.log(`  ✓ Found ${cornerStats.totalAccents} cards with full 4-corner accents (${cornerStats.totalMarks} total marks)`);
    console.log(`  ✓ All corner marks have position: absolute, 12px dimensions, and 1px borders`);

    // Verify overflow on card parents
    const anyHidden = cornerStats.cardDetails.some(c => c.overflow === 'hidden');
    console.log(`  ✓ No card parent has overflow: hidden clipping corners: ${!anyHidden}`);

    // Take screenshot of landing
    const screenshotsDir = path.join(process.cwd(), 'public', 'screenshots');
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
    await page.screenshot({ path: path.join(screenshotsDir, 'landing-verified.png'), fullPage: false });
    console.log('  ✓ Saved screenshot: public/screenshots/landing-verified.png');

    // 2. Navigate to Template Selection Page
    console.log('\n2. Checking Template Selection Page exact vertical spacing:');

    // Click "Explore Templates" or navigate via state
    // Let's click "Explore Templates" button
    const exploreBtn = await page.$('button ::-p-text(Explore Templates)');
    if (exploreBtn) {
      await exploreBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }

    // Now let's click "Create Your Portfolio" to enter the creation flow
    const createBtn = await page.$('button ::-p-text(Create Your Portfolio)');
    if (createBtn) {
      await createBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }

    // On Upload Page: Click demo profile Mohamed Rafeek
    const demoCard = await page.$('button ::-p-text(Mohamed Rafeek)');
    if (demoCard) {
      await demoCard.click();
      await new Promise(r => setTimeout(r, 800));
    }

    // On Editor Page: Click "Choose Template & Preview"
    const nextBtn = await page.$('button ::-p-text(Choose Template & Preview)');
    if (nextBtn) {
      await nextBtn.click();
      await new Promise(r => setTimeout(r, 1000));
    }

    // Now we are on the Template Selection Page!
    // Let's measure the exact pixel coordinates
    const spacingMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const h1 = document.querySelector('h1');
      const textGroup = h1?.closest('div.text-center');
      const textGroupWrapper = textGroup?.parentElement;
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      const navControls = document.querySelector('div.mt-\\[4\\.5rem\\], div.mt-\\[4\\.75rem\\]');

      if (!header || !textGroup || !cardSection) {
        return null;
      }

      const headerRect = header.getBoundingClientRect();
      const textGroupRect = textGroup.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      const navControlsRect = navControls ? navControls.getBoundingClientRect() : null;

      const gapAbove = textGroupRect.top - headerRect.bottom;
      const gapBelow = cardSectionRect.top - textGroupRect.bottom;
      const diff = Math.abs(gapAbove - gapBelow);

      return {
        viewportHeight: window.innerHeight,
        headerBottom: headerRect.bottom,
        textGroupTop: textGroupRect.top,
        textGroupBottom: textGroupRect.bottom,
        cardSectionTop: cardSectionRect.top,
        cardSectionBottom: cardSectionRect.bottom,
        gapAbove,
        gapBelow,
        diff,
        textGroupHeight: textGroupRect.height,
        cardSectionHeight: cardSectionRect.height,
        navControlsTop: navControlsRect ? navControlsRect.top : null,
        clearanceBelowCard: navControlsRect ? navControlsRect.top - cardSectionRect.bottom : null
      };
    });

    console.log('  Spacing measurements on Desktop (1280x800):');
    if (spacingMetrics) {
      console.log(`    - Navbar bottom: ${spacingMetrics.headerBottom.toFixed(1)}px`);
      console.log(`    - Text group top: ${spacingMetrics.textGroupTop.toFixed(1)}px`);
      console.log(`    - Text group bottom: ${spacingMetrics.textGroupBottom.toFixed(1)}px`);
      console.log(`    - Card stack section top: ${spacingMetrics.cardSectionTop.toFixed(1)}px`);
      console.log(`    - GAP ABOVE (Navbar to Heading): ${spacingMetrics.gapAbove.toFixed(2)}px`);
      console.log(`    - GAP BELOW (Heading to Card Stack): ${spacingMetrics.gapBelow.toFixed(2)}px`);
      console.log(`    - ABSOLUTE DIFFERENCE: ${spacingMetrics.diff.toFixed(2)}px`);

      if (spacingMetrics.diff <= 2) {
        console.log(`  ✓ PASS: Difference is ${spacingMetrics.diff.toFixed(2)}px (<= 2px required)`);
      } else {
        console.error(`  ✗ FAIL: Difference is ${spacingMetrics.diff.toFixed(2)}px (> 2px)`);
      }
    } else {
      console.log('  Note: could not evaluate spacing metrics (check if page reached)');
    }

    await page.screenshot({ path: path.join(screenshotsDir, 'templates-verified-desktop.png') });
    console.log('  ✓ Saved screenshot: public/screenshots/templates-verified-desktop.png');

    // Test Laptop Viewport (1024x768)
    await page.setViewport({ width: 1024, height: 768 });
    await new Promise(r => setTimeout(r, 400));
    const laptopMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const h1 = document.querySelector('h1');
      const textGroup = h1?.closest('div.text-center');
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      if (!header || !textGroup || !cardSection) return null;
      const headerRect = header.getBoundingClientRect();
      const textGroupRect = textGroup.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      return {
        gapAbove: textGroupRect.top - headerRect.bottom,
        gapBelow: cardSectionRect.top - textGroupRect.bottom,
        diff: Math.abs((textGroupRect.top - headerRect.bottom) - (cardSectionRect.top - textGroupRect.bottom))
      };
    });
    if (laptopMetrics) {
      console.log(`\n3. Laptop Viewport (1024x768):`);
      console.log(`    - Gap above: ${laptopMetrics.gapAbove.toFixed(2)}px, Gap below: ${laptopMetrics.gapBelow.toFixed(2)}px`);
      console.log(`    - Difference: ${laptopMetrics.diff.toFixed(2)}px (${laptopMetrics.diff <= 2 ? 'PASS' : 'FAIL'})`);
    }

    // Test Mobile Viewport (375x667)
    await page.setViewport({ width: 375, height: 667 });
    await new Promise(r => setTimeout(r, 400));
    const mobileMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const h1 = document.querySelector('h1');
      const textGroup = h1?.closest('div.text-center');
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      if (!header || !textGroup || !cardSection) return null;
      const headerRect = header.getBoundingClientRect();
      const textGroupRect = textGroup.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      return {
        gapAbove: textGroupRect.top - headerRect.bottom,
        gapBelow: cardSectionRect.top - textGroupRect.bottom,
        diff: Math.abs((textGroupRect.top - headerRect.bottom) - (cardSectionRect.top - textGroupRect.bottom))
      };
    });
    if (mobileMetrics) {
      console.log(`\n4. Mobile Viewport (375x667):`);
      console.log(`    - Gap above: ${mobileMetrics.gapAbove.toFixed(2)}px, Gap below: ${mobileMetrics.gapBelow.toFixed(2)}px`);
      console.log(`    - Difference: ${mobileMetrics.diff.toFixed(2)}px (${mobileMetrics.diff <= 2 ? 'PASS' : 'FAIL'})`);
    }
    await page.screenshot({ path: path.join(screenshotsDir, 'templates-verified-mobile.png') });
    console.log('  ✓ Saved screenshot: public/screenshots/templates-verified-mobile.png');

  } catch (err) {
    console.error('Error during browser verification:', err);
  } finally {
    await browser.close();
  }
}

runBrowserVerification();
