const express = require('express');
const puppeteer = require('puppeteer');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/search', async (req, res) => {
    // Voiceflow-დან გამოგზავნილი პარამეტრი (მაგალითად: toyota)
    const brand = req.query.brand || 'toyota'; 
    
    let browser;
    try {
        // Render-ზე მუშაობისთვის აუცილებელი კონფიგურაცია
        browser = await puppeteer.launch({
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || null,
            args: [
                '--no-sandbox', 
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--single-process'
            ]
        });

        const page = await browser.newPage();
        
        // აქ მივდივართ სასურველ საიტზე
        await page.goto(`https://www.myauto.ge/ka/s/00/0/0/0/0/0/0/0/car?mans_cars=1.1.20&currency=1&mileage_type=1`, {
            waitUntil: 'domcontentloaded'
        });
        
        const carTitle = await page.title();
        
        await browser.close();

        // ვაბრუნებთ პასუხს JSON ფორმატში Voiceflow-სთვის
        res.json({ 
            status: "success", 
            brand: brand,
            pageTitle: carTitle 
        });

    } catch (error) {
        if (browser) await browser.close();
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});