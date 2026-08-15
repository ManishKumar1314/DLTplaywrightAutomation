const { test, expect } = require('@playwright/test');

// This forces the test to use the actual Google Chrome browser
test.use({ channel: 'chrome' });


test.describe('Enterprise DLT Login Flow', () => {

    test('should complete full authentication flow and reach dashboard', async ({ page }) => {
        // 1. Navigate to the UAT environment
        await page.goto('http://10.222.196.88/home');

        // 2. Select the "Enterprise" login tab
        await page.getByText('Enterprise', { exact: true }).click();

        // 3. Fill Login Credentials
        await page.getByPlaceholder('Enter your Email Address').fill('Shalaka.Chopade@airtel.com');
        await page.getByPlaceholder('Enter your password').fill('Airtel@123');

        // 4. Handle Captcha 
        // NOTE: If there is no bypass, the test will wait here for you to type it manually
        // await page.pause(); // Uncomment this line if you need to type Captcha manually
        await page.locator('#inputTextCatpcha').fill('123456'); // Replace with actual locator/bypass

        await page.getByRole('button', { name: /Login|submit/i }).click();

        // 5. Disclaimer Page (Pre-OTP)
        // Wait for the disclaimer to appear and click "I Accept"
        const preOtpDisclaimer = page.getByRole('button', { name: 'I accept', exact: true });
        await expect(preOtpDisclaimer).toBeVisible({ timeout: 10000 });
        await preOtpDisclaimer.click();

        // 6. OTP Page
        // Assuming the page redirects to an OTP input field
        await expect(page).toHaveURL(/.*otp/); // Validation of URL change
        await page.locator('input[name="otp"]').fill('000000'); // Replace with your UAT OTP bypass
        await page.getByRole('button', { name: 'Submit' }).click();

        // 7. Dashboard Landing & Post-Login Disclaimer
        // Wait for dashboard to load
        await expect(page).toHaveURL(/.*dashboard/);

        // 8. Close the Dashboard Disclaimer Modal
        // We look for the "X" button or a "Close" button on the popup
        const dashboardDisclaimerCloseBtn = page.locator('.modal-close, .close-icon, [aria-label="Close"]'); 
        // Alternatively: page.getByRole('button', { name: 'close', exact: false })
        
        await expect(dashboardDisclaimerCloseBtn).toBeVisible();
        await dashboardDisclaimerCloseBtn.click();

        // 9. Final Validation
        // Verify the disclaimer is gone and user is on the dashboard
        await expect(dashboardDisclaimerCloseBtn).not.toBeVisible();
        await expect(page.getByText('Welcome to DLT Dashboard')).toBeVisible();
    });

});