"""Smoke test built app in Chrome, with an optional deployed site URL."""
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright, expect

if len(sys.argv) > 1:
    url = sys.argv[1]
else:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='dist'))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'))
    page = browser.new_page(viewport={'width': 1280, 'height': 960})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.get_by_text('English', exact=True).click()
    expect(page.locator('footer')).to_contain_text('Offline ready', timeout=60000)
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.locator('.title').click()
    page.locator('select').select_option('2026')
    page.locator('.jump button').filter(has_text='Aavani').click()
    page.get_by_role('button', name='Aavani 3, 2026-08-19').click()
    expect(page.locator('.art')).to_contain_text('19 August 2026')
    page.get_by_role('button', name='Next month').click()
    expect(page.locator('h1')).to_have_text('Purattasi')
    page.locator('.horizon .row button').click()
    expect(page.locator('.annual')).to_contain_text('Solar eclipse')
    page.keyboard.press('Escape')
    page.context.set_offline(True)
    page.reload()
    page.locator('.num-pref').click()
    page.locator('.pref-action button').click()
    page.locator('input').fill('Coimbatore')
    page.locator('.options button').first.click()
    expect(page.locator('.place')).to_contain_text('Coimbatore')
    page.set_viewport_size({'width': 360, 'height': 740})
    page.locator('.lang').click()
    expect(page.locator('.place')).to_contain_text('கோயம்புத்தூர்')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.reload()
    expect(page.locator('.place')).to_contain_text('கோயம்புத்தூர்')
    page.locator('.lang').click()
    page.locator('.num-pref').click()
    page.locator('.pref-action button').click()
    page.get_by_role('button', name='Enter coordinates').click()
    page.locator('[name=place]').fill('Vellalore')
    page.locator('[name=lat]').fill('10.98')
    page.locator('[name=lon]').fill('77.04')
    page.locator('form button').click()
    expect(page.locator('.place')).to_contain_text('Vellalore')
    page.reload()
    expect(page.locator('.place')).to_contain_text('Vellalore')
    page.get_by_role('button', name='Convert date').click()
    dialog = page.get_by_role('dialog')
    dialog.locator('input').fill('2027-01-15')
    expect(dialog.get_by_label('Tamil month')).to_have_value('Thai')
    expect(dialog.get_by_label('Year starting')).to_have_value('2026')
    dialog.get_by_label('Tamil day').select_option('2')
    expect(dialog.locator('input')).to_have_value('2027-01-16')
    dialog.get_by_role('button', name='Show in calendar').click()
    expect(page.locator('.art')).to_contain_text('16 January 2027')
    assert page.url.endswith('?date=2027-01-16')
    page.reload()
    expect(page.locator('.art')).to_contain_text('16 January 2027')
    page.context.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.get_by_role('button', name='Share date').click()
    page.get_by_role('button', name='Copy link').click()
    expect(page.get_by_text('Copied', exact=True)).to_be_visible()
    assert page.evaluate('navigator.clipboard.readText()') == url + '?date=2027-01-16'
    page.get_by_role('button', name='Copy date').click()
    expect(page.get_by_text('Copied', exact=True)).to_have_count(2)
    assert 'Thai 2' in page.evaluate('navigator.clipboard.readText()')
    page.keyboard.press('Escape')
    page.get_by_role('button', name='Today', exact=True).click()
    assert '?date=' not in page.url
    page.go_back()
    expect(page.locator('.art')).to_contain_text('16 January 2027')
    page.goto(url + '?date=2027-02-30')
    expect(page.locator('[aria-current="date"]')).to_be_visible()
    page.goto(url + '?date=2025-01-15')
    expect(page.locator('.next-holiday')).to_have_count(0)
    page.goto(url + '?date=2027-08-14')
    expect(page.locator('.next-holiday')).to_contain_text('Independence Day · Milad')
    page.goto(url + '?date=2027-01-15')
    expect(page.locator('.holiday-detail')).to_contain_text('Pongal')
    expect(page.locator('.cell[aria-pressed=true] .holiday-mark')).to_have_count(1)
    page.get_by_role('button', name='TN holidays').click()
    expect(page.locator('.holiday-list button')).to_have_count(24)
    page.locator('.holiday-list button').filter(has_text='Milad').click()
    expect(page.locator('.holiday-detail')).to_contain_text('Independence Day · Milad')
    page.locator('.lang').click()
    expect(page.locator('.holiday-detail')).to_contain_text('மிலாது நபி')
    page.get_by_role('button', name='தமிழ்நாடு விடுமுறைகள்').click()
    page.locator('dialog select').select_option('2026')
    page.locator('.holiday-list button').filter(has_text='வங்கிகளுக்கு மட்டும்').click()
    expect(page.locator('.holiday-detail')).to_contain_text('வங்கிகளுக்கு மட்டும்')
    assert page.url.endswith('?date=2026-04-01')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    # Direct browser printing must work before opening the in-app dialog.
    page.goto(url + '?date=2013-04-14')
    page.emulate_media(media='print')
    expect(page.locator('.paper-month')).to_be_visible()
    expect(page.locator('.paper-grid [data-day]').first).to_have_attribute('data-day', '2013-04-14')
    expect(page.locator('.paper-grid [data-day]').last).to_have_attribute('data-day', '2013-05-14')
    page.locator('.print-art').evaluate('img => img.decode()')
    assert 'Chithirai' in page.locator('.print-art').get_attribute('src')
    pdf = page.pdf(prefer_css_page_size=True, print_background=False)
    assert len(re.findall(rb'/Type\s*/Page\b', pdf)) == 1 and b'/Subtype /Image' in pdf
    page.emulate_media(media='screen')
    # Both print options must work offline, with no controls in the output.
    page.goto(url + '?date=2027-05-15')
    page.evaluate("window.print = () => window.printRequested = true")
    for language, option, count, last in [
        ('அச்சிடு', 0, 32, '2027-06-15'),
        ('Print', 1, 31, '2027-05-31'),
    ]:
        page.evaluate("window.printRequested = false")
        page.get_by_role('button', name=language, exact=True).click()
        expect(page.locator('.print-options select').nth(1)).to_have_value('illustrated')
        page.locator('.print-options select').first.select_option(str(option))
        page.locator('.print-options button').click()
        page.wait_for_function('window.printRequested')
        page.emulate_media(media='print')
        expect(page.locator('main')).to_be_hidden()
        expect(page.locator('.paper-month')).to_be_visible()
        cells = page.locator('.paper-grid [data-day]')
        expect(cells).to_have_count(count)
        expect(cells.last).to_have_attribute('data-day', last)
        expect(page.locator('.paper-holidays')).to_contain_text(
            'பக்ரீத்' if option == 0 else 'Bakrid')
        pdf = page.pdf(format='A4', prefer_css_page_size=True)
        assert len(re.findall(rb'/Type\s*/Page\b', pdf)) == 1
        page.emulate_media(media='screen')
        expect(page.locator('.paper-month')).to_be_hidden()
        if option == 0:
            page.locator('.lang').click()
    for scope, pages in [('year', 12), ('overview', 1)]:
        page.get_by_role('button', name='Print', exact=True).click()
        dialog.get_by_role('combobox', name='Calendar', exact=True).select_option('0')
        dialog.get_by_label('Period').select_option(scope)
        dialog.get_by_role('combobox', name='Year', exact=True).select_option('2027')
        dialog.get_by_label('Top binding space').check()
        dialog.get_by_label('Moon quarters').check()
        dialog.get_by_label('Language').select_option('both')
        page.evaluate('window.printRequested = false')
        page.locator('.print-options button').click()
        page.wait_for_function('window.printRequested')
        page.emulate_media(media='print')
        expect(page.locator('.print-art' if scope == 'year' else '.year-paintings img')).to_have_count(12)
        expect(page.locator('.paper-month')).to_have_count(12)
        expect(page.locator('.paper-grid svg').first).to_be_visible()
        cell = page.locator('[data-day="2027-04-14"]')
        expect(cell.locator('b')).to_have_text('1')
        assert cell.evaluate("""el => {
            const style = tag => getComputedStyle(el.querySelector(tag))
            return parseFloat(style('b').fontSize) > parseFloat(style('span').fontSize)
                && style('b').color !== style('span').color
        }""")
        pdf = page.pdf(prefer_css_page_size=True)
        assert len(re.findall(rb'/Type\s*/Page\b', pdf)) == pages
        page.emulate_media(media='screen')
    # Cached artwork follows Tamil boundaries, including after a reload.
    for date, month, season in [
        ('2027-04-14', 'Chithirai', 'Early summer'),
        ('2027-05-22', 'Vaikasi', 'Early summer'),
        ('2027-06-24', 'Aani', 'High summer'),
        ('2027-07-24', 'Aadi', 'High summer'),
        ('2027-08-24', 'Aavani', 'Rainy season'),
        ('2027-09-24', 'Purattasi', 'Rainy season'),
        ('2027-10-24', 'Aippasi', 'Cool season'),
        ('2027-11-25', 'Karthigai', 'Cool season'),
        ('2027-12-24', 'Margazhi', 'Early dew'),
        ('2028-01-24', 'Thai', 'Early dew'),
        ('2028-02-24', 'Maasi', 'Late dew'),
        ('2028-03-24', 'Panguni', 'Late dew'),
    ]:
        page.goto(url + '?date=' + date)
        page.set_viewport_size({'width': 1280, 'height': 960})
        expect(page.locator('.season-name')).to_have_text(season)
        painting = page.locator('.month-painting')
        painting.evaluate('img => img.decode()')
        assert month in painting.evaluate('img => img.currentSrc')
        page.set_viewport_size({'width': 390, 'height': 844})
        expect(page.locator('.season-line')).to_have_text(season)
        painting.evaluate('img => img.decode()')
        assert month in painting.evaluate('img => img.currentSrc')
    page.goto(url + '?date=2027-11-25')
    page.locator('.num-pref').click()
    page.get_by_label('Show monthly paintings').uncheck()
    page.reload()
    expect(page.locator('h1')).to_have_text('Karthigai')
    expect(page.locator('.month-painting')).to_have_count(0)
    page.evaluate("window.print = () => window.printRequested = true")
    for style in ['illustrated', 'classic', 'minimal']:
        page.evaluate('window.printRequested = false')
        page.get_by_role('button', name='Print', exact=True).click()
        dialog.get_by_label('Print style').select_option(style)
        page.locator('.print-options button').click()
        page.wait_for_function('window.printRequested')
        page.emulate_media(media='print')
        expect(page.locator('.paper .dawn')).to_have_count(int(style == 'classic'))
        expect(page.locator('.print-art')).to_have_count(int(style == 'illustrated'))
        if style == 'illustrated':
            expect(page.locator('.print-season')).to_have_text('Cool season')
            assert page.locator('.print-art').evaluate('img => img.naturalWidth') == 2160
        page.emulate_media(media='screen')
    page.context.set_offline(False)
    page.get_by_role('button', name='Subscribe', exact=True).click()
    expect(page.locator('.feed')).to_have_count(6)
    link = page.locator('.feed a').first
    expect(link).to_have_attribute('href', url + 'feeds/dates.ics')
    with page.expect_download() as pending:
        link.click()
    assert pending.value.path().read_bytes().startswith(b'BEGIN:VCALENDAR\r\n')
    assert not errors, errors
    # Exercise the native branch with an isolated origin storage context.
    shell = browser.new_page()
    shell.add_init_script("window.androidBridge = {}")
    shell.goto(url + '?date=2027-01-15')
    shell.get_by_text('English', exact=True).click()
    expect(shell.locator('footer')).to_contain_text('Offline ready')
    assert not shell.evaluate('navigator.serviceWorker.getRegistrations().then(r => r.length)')
    shell.get_by_role('button', name='Subscribe', exact=True).click()
    feed = shell.locator('.feed a').first
    expect(feed).to_have_attribute('href', 'https://pulari.covai.org/feeds/dates.ics')
    assert feed.get_attribute('download') is None
    shell.keyboard.press('Escape')
    shell.get_by_role('button', name='TN holidays').click()
    assert shell.locator('dialog a').get_attribute('target') is None
    browser.close()
print('Passed browser and offline checks')
