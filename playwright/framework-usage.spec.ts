// @ts-check
// The visit counts of Medsyntax Framework (framework/scripts/usage.js): one visit, only fixed texts, and the opt-out.
// Visits are counted only at the published address, so these tests serve the local files there. Nothing reaches the
// real Matomo: the tests answer its requests themselves.
import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const PUBLISHED = 'https://mrgtverleg-lgtm.github.io/MedsyntaxQA/framework/';
const LOCAL = 'http://localhost:8123/framework/';
const optOut = (page: Page) => page.getByRole('checkbox', { name: "Don't count my visits" });

/** The addresses of the requests to Matomo, as they are sent. */
async function catchVisits(page: Page) {
    const visits: URL[] = [];
    await page.route('https://www.medsyntax.org/**', route => {
        visits.push(new URL(route.request().url()));
        return route.fulfill({ status: 204 });
    });
    await page.route(PUBLISHED + '**', route => {
        const file = new URL(route.request().url()).pathname.replace('/MedsyntaxQA/framework/', '') || 'index.html';
        return route.fulfill({ path: path.join('framework', file) });
    });
    await page.addInitScript(() => localStorage.setItem('medsyntax.hideWipNotice', '1'));
    return visits;
}

test('a visit is counted once, without the search in the address', async ({ page }) => {
    const visits = await catchVisits(page);
    await page.goto(PUBLISHED + '?s=secretsearch#alsosecret');
    await expect.poll(() => visits.length).toBe(1);
    const { rand, ...sent } = Object.fromEntries(visits[0].searchParams);
    expect(visits[0].origin + visits[0].pathname).toBe('https://www.medsyntax.org/matomo/matomo.php');
    expect(rand).toMatch(/^\d+$/);
    expect(sent).toEqual({ idsite: '3', rec: '1', apiv: '1', send_image: '0', url: PUBLISHED, action_name: 'MedSyntax Framework' });
    await page.locator('.card').first().click();
    await page.waitForLoadState('networkidle');
    expect(visits).toHaveLength(1);
});

test('after "Don\'t count my visits" nothing is sent, until it is switched off again', async ({ page }) => {
    const visits = await catchVisits(page);
    await page.goto(PUBLISHED);
    await expect.poll(() => visits.length).toBe(1);
    await optOut(page).check();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(optOut(page)).toBeChecked();
    expect(visits).toHaveLength(1);
    await optOut(page).uncheck();
    await page.reload();
    await expect.poll(() => visits.length).toBe(2);
});

test('nothing is sent when the browser asks not to be tracked', async ({ page }) => {
    const visits = await catchVisits(page);
    await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
    await page.goto(PUBLISHED, { waitUntil: 'networkidle' });
    await expect(page.locator('.card').first()).toBeVisible();
    expect(visits).toHaveLength(0);
});

test('a local copy is not counted', async ({ page }) => {
    const visits = await catchVisits(page);
    await page.goto(LOCAL, { waitUntil: 'networkidle' });
    await expect(optOut(page)).toBeVisible();
    expect(visits).toHaveLength(0);
});

test('the page works when Matomo can\'t be reached', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await catchVisits(page);
    await page.route('https://www.medsyntax.org/**', route => route.abort());
    await page.goto(PUBLISHED, { waitUntil: 'networkidle' });
    await page.locator('.card[data-id="PICO"]').click();
    await expect(page.locator('#f-v0')).toBeVisible();
    expect(errors).toEqual([]);
});
