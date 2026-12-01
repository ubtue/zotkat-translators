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
	"lastUpdated": "2026-12-01 09:01:11"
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
		let keywords = keywordsElement?.textContent?.replace(/(Klíčová\s*slova|Keywords):\s*/i, '')?.split(/;/);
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
	{
		"type": "web",
		"url": "https://journals.phil.muni.cz/religio/article/view/44092",
		"items": [
			{
				"itemType": "journalArticle",
				"title": "Religionistické i lidské vzpomínání na Ivana Štampacha mezi Brnem, Pardubicemi a Prahou",
				"creators": [
					{
						"firstName": "Luboš",
						"lastName": "Bělka",
						"creatorType": "author"
					},
					{
						"firstName": "Tomáš",
						"lastName": "Bubík",
						"creatorType": "author"
					},
					{
						"firstName": "Dušan",
						"lastName": "Lužný",
						"creatorType": "author"
					},
					{
						"firstName": "Miloš",
						"lastName": "Mrázek",
						"creatorType": "author"
					},
					{
						"firstName": "Dalibor",
						"lastName": "Papoušek",
						"creatorType": "author"
					},
					{
						"firstName": "Jitka",
						"lastName": "Schlichtsová",
						"creatorType": "author"
					},
					{
						"firstName": "Jan",
						"lastName": "Sušer",
						"creatorType": "author"
					},
					{
						"firstName": "Zdeněk",
						"lastName": "Vojtíšek",
						"creatorType": "author"
					}
				],
				"date": "2026/07/21",
				"DOI": "10.5817/Rel2026-44092",
				"ISSN": "2336-4475",
				"issue": "1",
				"journalAbbreviation": "Religio",
				"language": "cs",
				"libraryCatalog": "journals.phil.muni.cz",
				"pages": "197-205",
				"publicationTitle": "Religio",
				"rights": "Copyright © 2026 Religio",
				"url": "https://journals.phil.muni.cz/religio/article/view/44092",
				"volume": "34",
				"attachments": [
					{
						"title": "Snapshot",
						"mimeType": "text/html"
					}
				],
				"tags": [
					{
						"tag": "Ivan"
					},
					{
						"tag": "Štampach"
					},
					{
						"tag": "Štampach, Ivan"
					}
				],
				"notes": [
					{
						"note": "orcid:0000-0001-8437-4066 | Luboš Bělka | taken from website"
					},
					{
						"note": "orcid:0000-0002-0914-9229 | Tomáš Bubík | taken from website"
					},
					{
						"note": "orcid:0000-0002-8875-2068 | Dalibor Papoušek | taken from website"
					},
					{
						"note": "orcid:0009-0007-7599-3675 | Jitka Schlichtsová | taken from website"
					},
					{
						"note": "orcid:0000-0001-9820-3495 | Zdeněk Vojtíšek | taken from website"
					},
					"handle:https://hdl.handle.net/11222.digilib/digilib.84334"
				],
				"seeAlso": []
			}
		]
	},
	{
		"type": "web",
		"url": "https://journals.phil.muni.cz/religio/article/view/43050",
		"items": [
			{
				"itemType": "journalArticle",
				"title": "Perspectives on martyrdom among medieval Franciscans in Asia",
				"creators": [
					{
						"firstName": "Jana",
						"lastName": "Valtrová",
						"creatorType": "author"
					}
				],
				"date": "2026/06/30",
				"DOI": "10.5817/Rel2026-43050",
				"ISSN": "2336-4475",
				"abstractNote": "The paper analyzes perspectives on martyrdom in Franciscan letters and accounts regarding Christian missions in Asia during the 13th and 14th centuries. The accounts include, among others, those of William of Rubruck, John of Plano Carpini, John of Montecorvino, Andrew of Perugia, and Pascal of Vittoria. The aim of this analysis is to explore the authors' views on the martyrdom of their fellow friars but also on martyrdom as a potential and/or desirable part of their own mission. The paper points out a variety of attitudes to martyrdom, ranging from an explicit desire to silent rejection, and considers the discourses of memories of martyr death around medieval Asia, outside the regions under direct Muslim rule.",
				"issue": "1",
				"journalAbbreviation": "Religio",
				"language": "en",
				"libraryCatalog": "journals.phil.muni.cz",
				"pages": "9-29",
				"publicationTitle": "Religio",
				"rights": "Copyright ©",
				"url": "https://journals.phil.muni.cz/religio/article/view/43050",
				"volume": "34",
				"attachments": [
					{
						"title": "Snapshot",
						"mimeType": "text/html"
					}
				],
				"tags": [
					{
						"tag": "Christian missions to Asia"
					},
					{
						"tag": "Christian-Muslim encounter"
					},
					{
						"tag": "Franciscans"
					},
					{
						"tag": "Mongolian empire"
					},
					{
						"tag": "martyrdom"
					}
				],
				"notes": [
					{
						"note": "orcid:0000-0003-4660-6086 | Jana Valtrová | taken from website"
					},
					"handle:https://hdl.handle.net/11222.digilib/digilib.84324"
				],
				"seeAlso": []
			}
		]
	}
]
/** END TEST CASES **/
