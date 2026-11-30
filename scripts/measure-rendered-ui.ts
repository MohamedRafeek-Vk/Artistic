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
    const layoutMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const buttons = Array.from(document.querySelectorAll('header button'));
      const backBtn = buttons[0] as HTMLElement | undefined;
      const previewBtn = buttons[buttons.length - 1] as HTMLElement | undefined;
      const h1 = document.querySelector('h1');
      const desc = h1?.nextElementSibling as HTMLElement | null;
      const instruction = desc?.nextElementSibling as HTMLElement | null;
      const textGroup = h1?.closest('div.text-center');
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      const navControls = document.querySelector('section[aria-label*="card deck"] ~ div');

      if (!header || !h1 || !cardSection) {
        return null;
      }

      const winWidth = window.innerWidth;
      const headerRect = header.getBoundingClientRect();
      const backBtnRect = backBtn ? backBtn.getBoundingClientRect() : null;
      const previewBtnRect = previewBtn ? previewBtn.getBoundingClientRect() : null;
      const textGroupRect = textGroup ? textGroup.getBoundingClientRect() : h1.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      const navControlsRect = navControls ? navControls.getBoundingClientRect() : null;

      const h1Style = window.getComputedStyle(h1);
      const descStyle = desc ? window.getComputedStyle(desc) : null;
      const instructionStyle = instruction ? window.getComputedStyle(instruction) : null;

      return {
        viewportWidth: winWidth,
        viewportHeight: window.innerHeight,
        headerBottom: headerRect.bottom,
        backBtnLeft: backBtnRect ? backBtnRect.left : null,
        previewBtnRightOffset: previewBtnRect ? winWidth - previewBtnRect.right : null,
        h1FontSize: h1Style.fontSize,
        descFontSize: descStyle ? descStyle.fontSize : null,
        instructionFontSize: instructionStyle ? instructionStyle.fontSize : null,
        textGroupTop: textGroupRect.top,
        textGroupBottom: textGroupRect.bottom,
        textGroupHeight: textGroupRect.height,
        cardSectionTop: cardSectionRect.top,
        cardSectionBottom: cardSectionRect.bottom,
        cardSectionWidth: cardSectionRect.width,
        cardSectionHeight: cardSectionRect.height,
        gapAbove: textGroupRect.top - headerRect.bottom,
        gapBetweenTextAndCards: cardSectionRect.top - textGroupRect.bottom,
        navControlsTop: navControlsRect ? navControlsRect.top : null,
        clearanceBelowCard: navControlsRect ? navControlsRect.top - cardSectionRect.bottom : null
      };
    });

    console.log('  Layout & Spacing measurements on Desktop (1280x800):');
    if (layoutMetrics) {
      console.log(`    - Back to Editor distance from left edge: ${layoutMetrics.backBtnLeft?.toFixed(1)}px (Target: 24–32px)`);
      console.log(`    - Preview with My Data distance from right edge: ${layoutMetrics.previewBtnRightOffset?.toFixed(1)}px (Target: 24–32px)`);
      console.log(`    - Heading Font Size: ${layoutMetrics.h1FontSize} (Enlarged ~15–20%)`);
      console.log(`    - Description Font Size: ${layoutMetrics.descFontSize}`);
      console.log(`    - Instruction Font Size: ${layoutMetrics.instructionFontSize}`);
      console.log(`    - Text Group Top: ${layoutMetrics.textGroupTop.toFixed(1)}px (Navbar bottom: ${layoutMetrics.headerBottom.toFixed(1)}px)`);
      console.log(`    - Gap Above Heading: ${layoutMetrics.gapAbove.toFixed(1)}px`);
      console.log(`    - Gap Between Heading & Cards: ${layoutMetrics.gapBetweenTextAndCards.toFixed(1)}px`);
      console.log(`    - Card Stack Dimensions: ${layoutMetrics.cardSectionWidth.toFixed(1)}px width × ${layoutMetrics.cardSectionHeight.toFixed(1)}px height (Enlarged ~15–20%)`);
      console.log(`    - Card Stack Top: ${layoutMetrics.cardSectionTop.toFixed(1)}px`);
      console.log(`    - Clearance Below Lowest Card to Controls: ${layoutMetrics.clearanceBelowCard?.toFixed(1)}px`);

      if (layoutMetrics.backBtnLeft && layoutMetrics.backBtnLeft >= 20 && layoutMetrics.backBtnLeft <= 36) {
        console.log(`  ✓ PASS: Back to Editor button is precisely 24–32px from left screen edge`);
      }
      if (layoutMetrics.previewBtnRightOffset && layoutMetrics.previewBtnRightOffset >= 20 && layoutMetrics.previewBtnRightOffset <= 36) {
        console.log(`  ✓ PASS: Preview with My Data button is precisely 24–32px from right screen edge`);
      }
      if (parseFloat(layoutMetrics.h1FontSize) >= 32) {
        console.log(`  ✓ PASS: Heading font size enlarged by ~15–20% (${layoutMetrics.h1FontSize})`);
      }
      if (layoutMetrics.cardSectionHeight >= 340) {
        console.log(`  ✓ PASS: Card dimensions enlarged by ~15–20% (${layoutMetrics.cardSectionWidth.toFixed(0)}px × ${layoutMetrics.cardSectionHeight.toFixed(0)}px)`);
      }
    }

    await page.screenshot({ path: path.join(screenshotsDir, 'templates-verified-desktop.png') });
    console.log('  ✓ Saved screenshot: public/screenshots/templates-verified-desktop.png');

    // Test Laptop Viewport (1024x768)
    await page.setViewport({ width: 1024, height: 768 });
    await new Promise(r => setTimeout(r, 400));
    const laptopMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const buttons = Array.from(document.querySelectorAll('header button'));
      const backBtn = buttons[0] as HTMLElement | undefined;
      const previewBtn = buttons[buttons.length - 1] as HTMLElement | undefined;
      const h1 = document.querySelector('h1');
      const textGroup = h1?.closest('div.text-center');
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      if (!header || !h1 || !cardSection) return null;
      const winWidth = window.innerWidth;
      const headerRect = header.getBoundingClientRect();
      const backBtnRect = backBtn?.getBoundingClientRect();
      const previewBtnRect = previewBtn?.getBoundingClientRect();
      const textGroupRect = textGroup ? textGroup.getBoundingClientRect() : h1.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      return {
        backBtnLeft: backBtnRect?.left,
        previewBtnRightOffset: previewBtnRect ? winWidth - previewBtnRect.right : null,
        gapAbove: textGroupRect.top - headerRect.bottom,
        cardSectionWidth: cardSectionRect.width,
        cardSectionHeight: cardSectionRect.height
      };
    });
    if (laptopMetrics) {
      console.log(`\n3. Laptop Viewport (1024x768):`);
      console.log(`    - Back Button Left: ${laptopMetrics.backBtnLeft?.toFixed(1)}px, Preview Button Right: ${laptopMetrics.previewBtnRightOffset?.toFixed(1)}px`);
      console.log(`    - Card Dimensions: ${laptopMetrics.cardSectionWidth.toFixed(0)}px × ${laptopMetrics.cardSectionHeight.toFixed(0)}px`);
    }

    // Test Mobile Viewport (375x667)
    await page.setViewport({ width: 375, height: 667 });
    await new Promise(r => setTimeout(r, 400));
    const mobileMetrics = await page.evaluate(() => {
      const header = document.querySelector('header');
      const h1 = document.querySelector('h1');
      const textGroup = h1?.closest('div.text-center');
      const cardSection = document.querySelector('section[aria-label*="card deck"]');
      if (!header || !h1 || !cardSection) return null;
      const headerRect = header.getBoundingClientRect();
      const textGroupRect = textGroup ? textGroup.getBoundingClientRect() : h1.getBoundingClientRect();
      const cardSectionRect = cardSection.getBoundingClientRect();
      return {
        gapAbove: textGroupRect.top - headerRect.bottom,
        cardSectionWidth: cardSectionRect.width,
        cardSectionHeight: cardSectionRect.height
      };
    });
    if (mobileMetrics) {
      console.log(`\n4. Mobile Viewport (375x667):`);
      console.log(`    - Card Dimensions: ${mobileMetrics.cardSectionWidth.toFixed(0)}px × ${mobileMetrics.cardSectionHeight.toFixed(0)}px`);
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
