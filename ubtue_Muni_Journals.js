{
	"translatorID": "7c7d6ff9-ddd8-4d15-afed-7244d9a2917c",
	"label": "ubtue_Muni_Journals",
	"creator": "Mara Spieß",
	"target": "journals.(phil.)?muni.cz/",
	"minVersion": "5.0",
	"maxVersion": "",
	"priority": 100,
	"inRepository": true,
	"translatorType": 4,
	"browserSupport": "gcsibv",
	"lastUpdated": "2026-11-30 16:00:25"
}

/*
	***** BEGIN LICENSE BLOCK *****

	Copyright © 2026 Universität Tübingen

	This file is part of Zotero.

	Zotero is free software: you can redistribute it and/or modify
	it under the terms of the GNU Affero General Public License as published by
	the Free Software Foundation, either version 3 of the License, or
	(at your option) any later version.

	Zotero is distributed in the hope that it will be useful,
	but WITHOUT ANY WARRANTY; without even the implied warranty of
	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
	GNU Affero General Public License for more details.

	You should have received a copy of the GNU Affero General Public License
	along with Zotero. If not, see <http://www.gnu.org/licenses/>.

	***** END LICENSE BLOCK *****
*/


function detectWeb(doc, url) {
	if (url.includes('/article/')) {
		return 'journalArticle';
	}
	else if (url.includes('/issue/') && getSearchResults(doc, true)) {
		return 'multiple';
	}
	return false;
}

function getSearchResults(doc, checkOnly) {
	var items = {};
	var found = false;
	var rows = doc.querySelectorAll('h4.toc_title > a[href*="/article/"]');
	for (let row of rows) {
		let href = row.href;
		let title = ZU.trimInternal(row.textContent);
		if (!href || !title) continue;
		if (checkOnly) return true;
		found = true;
		items[href] = title;
	}
	return found ? items : false;
}

async function doWeb(doc, url) {
	if (detectWeb(doc, url) == 'multiple') {
		let items = await Zotero.selectItems(getSearchResults(doc, false));
		if (!items) return;
		for (let url of Object.keys(items)) {
			await scrape(await requestDocument(url));
		}
	}
	else {
		await scrape(doc, url);
	}
}

function getOrcids (doc, item) {
	let orcidElements = doc.querySelectorAll('span.orcid');
	orcidElements.forEach(orcidElement => {
		let metaItem = orcidElement.closest('.meta__item');
		let orcidLink = orcidElement.querySelector('a[href^="https://orcid.org"]');
		let authorLink = metaItem && metaItem.querySelector('a[href*="/authors/"]');
		if (orcidLink && authorLink) {
			let orcid = orcidLink.href.replace(/^https:\/\/orcid\.org\//, '');
			let author = ZU.trimInternal(authorLink.textContent);
			if (orcid && author) {
				item.notes.push({
					note: `orcid:${orcid} | ${author} | taken from website`
				});
			}
		}
	})
}

function getKeywords (doc, item) {
	let keywordsElement = doc.querySelector('section.keywords');
	if (keywordsElement) {
		let keywords = keywordsElement?.textContent?.replace(/Klíčová\s*slova:\s*/i, '')?.split(/;/);
		keywords.forEach(keyword => {
			item.tags.push(ZU.trim(keyword));
		})
	}
}

function getHandle (doc, item) {
	let handle = doc.querySelector('a[href*="hdl.handle.net"]');
	if (handle) {
		handle = ZU.trimInternal(handle.textContent);
		item.notes.push('handle:' + handle.replace(/^http:\/\//i, 'https://'));
	}
}

async function scrape(doc, url = doc.location.href) {
	let translator = Zotero.loadTranslator('web');
	// Embedded Metadata
	translator.setTranslator('951c027d-74ac-47d4-a107-9c3069ab7b48');
	translator.setDocument(doc);
	
	translator.setHandler('itemDone', (_obj, item) => {

		if (ZU.xpathText(doc, '//meta[@name="DC.Type.articleType"]/@content') == "Recenze") item.tags.push('RezensionstagPica');

		getOrcids (doc, item);
		getKeywords (doc, item);
		getHandle (doc, item);
		
		item.complete();
	});

	let em = await translator.getTranslatorObject();
	await em.doWeb(doc, url);
}

/** BEGIN TEST CASES **/
var testCases = [
]
/** END TEST CASES **/
