'use strict';
'require baseclass';
'require ui';

/* File browser links use href="#" as JS action triggers; prevent page scroll */
document.addEventListener('click', function(ev) {
	if (ev.target?.closest?.('.cbi-filebrowser a[href="#"]'))
		ev.preventDefault();
}, true);

function getChildren(node) {
	const raw = node?.children ?? {};
	const children = [];

	for (const name in raw) {
		if (!Object.prototype.hasOwnProperty.call(raw, name))
			continue;

		const child = raw[name];

		if (!child.satisfied || !Object.prototype.hasOwnProperty.call(child, 'title'))
			continue;

		children.push(Object.assign({}, child, { name: name }));
	}

	return children.sort((a, b) => {
		const oa = a.order ?? 1000;
		const ob = b.order ?? 1000;

		if (oa != ob)
			return oa - ob;

		return (a.name < b.name) ? -1 : ((a.name > b.name) ? 1 : 0);
	});
}


const breakHintCells = [
	'.assoclist tr > td',
	'#status_leases4 tr > td:first-child',
	'#status_leases6 tr > td:nth-child(2)',
	'#status_self_generated tr > td:nth-child(2)',
	'#lease4_status_table tr > td:first-child',
	'#lease6_status_table tr > td:nth-child(2)',
	'#self_generated_status_table tr > td:nth-child(2)'
].join(', ');

function prepareBreakHints() {
	document.querySelectorAll(breakHintCells).forEach(td => {
		if (td.querySelector('wbr'))
			return;

		const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
		const nodes = [];

		while (walker.nextNode())
			nodes.push(walker.currentNode);

		nodes.forEach(node => {
			const text = node.nodeValue;

			if (!/[(),]/.test(text))
				return;

			const frag = document.createDocumentFragment();
			const re = /([(),])/g;
			let last = 0, match;

			while ((match = re.exec(text))) {
				const idx = match.index;
				const ch = match[1];

				if (ch === '(') {
					frag.appendChild(document.createTextNode(text.slice(last, idx)));
					frag.appendChild(document.createElement('wbr'));
					frag.appendChild(document.createTextNode('('));
				}
				else if (ch === ',') {
					frag.appendChild(document.createTextNode(text.slice(last, idx + 1)));
					frag.appendChild(document.createElement('wbr'));
				}
				else {
					frag.appendChild(document.createTextNode(text.slice(last, idx + 1)));
				}

				last = idx + 1;
			}

			if (last < text.length)
				frag.appendChild(document.createTextNode(text.slice(last)));

			node.parentNode.replaceChild(frag, node);
		});
	});
}

if (document.readyState === 'loading')
	document.addEventListener('DOMContentLoaded', prepareBreakHints);
else
	prepareBreakHints();

new MutationObserver(prepareBreakHints).observe(document.documentElement, {
	childList: true,
	subtree: true,
});

return baseclass.extend({
	__init__() {
		ui.menu.load().then(tree => this.render(tree));
	},

	render(tree) {
		const root = tree?.children?.admin ?? tree;
		const ul = document.querySelector('#tabmenu-list');

		if (!ul)
			return;

		this.renderTree(ul, root, 'admin', 1);

		if (ul.children.length == 0) {
			const cell = ul.closest('td');

			if (cell)
				cell.style.display = 'none';
		}
	},

	renderTree(ul, node, url, level) {
		const path = L.env.dispatchpath ?? [];

		getChildren(node).forEach(child => {
			if (child.name === 'logout')
				return;

			const active = (path[level] === child.name);
			const kids = getChildren(child);
			const cls = 'tabmenu-lv%d'.format(level);
			const style = 'display:block;padding-left:%dpx;%s'.format(
				(level - 1) * 20 + 5,
				active ? 'font-weight:bold;background:#5a757c;' : ''
			);

			ul.appendChild(E('li', { 'class': cls }, [
				E('a', {
					'href': L.url(url, child.name),
					'style': style
				}, [ _(child.title) ])
			]));

			if (active && kids.length)
				this.renderTree(ul, child, url + '/' + child.name, level + 1);
		});
	}
});
