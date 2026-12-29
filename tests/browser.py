"""Smoke test built app in Chrome, with an optional deployed site URL."""
import os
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
    page.locator('nav button').first.click()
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
    page.locator('nav button').first.click()
    page.locator('.manual').click()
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
    page.context.set_offline(False)
    page.get_by_role('button', name='Subscribe', exact=True).click()
    expect(page.locator('.feed')).to_have_count(5)
    link = page.locator('.feed a').first
    expect(link).to_have_attribute('href', url + 'feeds/dates.ics')
    with page.expect_download() as pending:
        link.click()
    assert pending.value.path().read_bytes().startswith(b'BEGIN:VCALENDAR\r\n')
    assert not errors, errors
    browser.close()
print('Passed browser and offline checks')
