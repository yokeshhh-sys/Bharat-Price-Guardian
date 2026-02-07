import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function getPrice(url) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        await page.setUserAgent(USER_AGENT);
        await page.setViewport({ width: 1280, height: 800 });

        // Optimization: Block images and stylesheets to save bandwidth using CDP
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            if (['image', 'stylesheet', 'font'].includes(req.resourceType())) {
                req.abort();
            } else {
                req.continue();
            }
        });

        console.log(`Scraping URL: ${url}`);
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

        let priceText = null;
        let title = null;
        let imageUrl = null;

        if (url.includes('amazon.in')) {
            // Amazon Selectors
            try {
                await page.waitForSelector('.a-price-whole', { timeout: 5000 });
                priceText = await page.$eval('.a-price-whole', el => el.innerText);
                title = await page.$eval('#productTitle', el => el.innerText.trim());
                imageUrl = await page.$eval('#landingImage', el => el.src);
            } catch (e) {
                console.warn('Amazon selector failed, trying fallback...');
                // Fallbacks can be added here
            }
        } else if (url.includes('flipkart.com')) {
            // Flipkart Selectors
            try {
                // Flipkart class names are dynamic/obscure usually, but some stick.
                // Often check for current price class
                // This specific class might benefit from more robust searching if it changes frequently
                // Common one: ._30jeq3 ._16Jk6d
                // Let's try to query by text containing ₹ if class fails, but class is safer first
                await page.waitForSelector('div[class*="_30jeq3"]', { timeout: 5000 });
                priceText = await page.$eval('div[class*="_30jeq3"]', el => el.innerText);
                title = await page.$eval('.B_NuCI', el => el.innerText.trim());
                // Image selector varies, try common one
                imageUrl = await page.$eval('img[class*="_396cs4"]', el => el.src);

            } catch (e) {
                console.warn('Flipkart selector failed');
            }
        } else {
            throw new Error('Unsupported URL provided.');
        }

        if (!priceText) {
            throw new Error('Failed to extract price.');
        }

        // Clean price string: remove commas, currency symbols, whitespace
        const cleanPrice = parseFloat(priceText.replace(/[^0-9.]/g, ''));

        return {
            price: cleanPrice,
            title,
            imageUrl,
            timestamp: new Date()
        };

    } catch (error) {
        console.error(`Error scraping ${url}:`, error.message);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

export { getPrice };
