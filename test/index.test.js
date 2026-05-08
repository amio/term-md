import assert from 'node:assert/strict';
import test from 'node:test';

import termMd, { defaultOptions } from '../src/index.js';

const wrap = (name) => (value) => `${name}(${value})`;

test('exports requested default options', () => {
  for (const key of [
    'code',
    'blockquote',
    'html',
    'heading',
    'firstHeading',
    'hr',
    'listitem',
    'table',
    'paragraph',
    'strong',
    'em',
    'codespan',
    'del',
    'link',
    'href',
    'list',
    'width',
    'reflowText',
    'showSectionPrefix',
    'unescape',
    'emoji',
    'tableOptions',
    'tab',
  ]) {
    assert.ok(key in defaultOptions);
  }
});

test('renders headings with first heading, section prefix, and overrides', () => {
  const output = termMd('# Title\n\n## Details', {
    firstHeading: wrap('FIRST'),
    heading: wrap('HEAD'),
  });

  assert.equal(output, 'FIRST(# Title)\n\nHEAD(## Details)');
  assert.equal(
    termMd('# Title', {
      firstHeading: wrap('FIRST'),
      showSectionPrefix: false,
    }),
    'FIRST(Title)',
  );
});

test('renders inline emphasis, code spans, deletion, and links', () => {
  const output = termMd('A **bold** *em* `code` ~~old~~ [site](https://x.test).', {
    paragraph: (value) => value,
    strong: wrap('STRONG'),
    em: wrap('EM'),
    codespan: wrap('CODE'),
    del: wrap('DEL'),
    link: wrap('LINK'),
    href: wrap('HREF'),
  });

  assert.equal(
    output,
    'A STRONG(bold) EM(em) CODE(code) DEL(old) LINK(site) HREF(https://x.test).',
  );
});

test('renders block-level elements and applies block formatters', () => {
  const output = termMd('> quote\n\n---\n\n<div>x</div>\n\n```js\nconst x = 1;\n```', {
    blockquote: wrap('QUOTE'),
    hr: wrap('HR'),
    html: wrap('HTML'),
    code: wrap('BLOCKCODE'),
    paragraph: (value) => value,
  });

  assert.equal(output, 'QUOTE(quote)\n\nHR(---)\n\nHTML(<div>x</div>)\n\nBLOCKCODE(const x = 1;)');
});

test('renders unordered, ordered, and custom lists', () => {
  assert.equal(termMd('- a\n- b', { listitem: (value) => value }), '- a\n- b');
  assert.equal(termMd('1. a\n2. b', { listitem: (value) => value }), '1. a\n2. b');
  assert.equal(
    termMd('- [x] done\n- [ ] todo', { listitem: (value) => value }),
    '- [x] done\n- [ ] todo',
  );
  assert.equal(
    termMd('- a\n- b', {
      listitem: (value) => value,
      list: (body, ordered) => `${ordered ? 'ordered' : 'unordered'}:${body}`,
    }),
    'unordered:- a\n- b',
  );
});

test('renders simple markdown tables without extra dependencies', () => {
  const output = termMd('| Name | Qty |\n| --- | ---: |\n| Apple | 12 |', {
    table: wrap('TABLE'),
  });

  assert.equal(output, 'TABLE(Name  | Qty\n------|----\nApple |  12)');
});

test('uses table options and display width for terminal table alignment', () => {
  assert.equal(
    termMd('| 名称 | Qty |\n| --- | --- |\n| 苹果 | 12 |', {
      table: (value) => value,
    }),
    '名称 | Qty\n-----|----\n苹果 | 12 ',
  );
  assert.equal(
    termMd('| 名称 | Qty |\n| --- | --- |\n| 苹果 | 12 |', {
      table: (value) => value,
      tableOptions: {
        paddingLeft: 1,
        paddingRight: 1,
        colWidths: [6, 5],
      },
    }),
    ' 名称  |  Qty \n-------|------\n 苹果  |  12  ',
  );
});

test('supports paragraph reflow, entity unescape, emoji removal, and tab size', () => {
  assert.equal(
    termMd('one two three four five', {
      paragraph: (value) => value,
      reflowText: true,
      width: 10,
    }),
    'one two\nthree four\nfive',
  );
  assert.equal(termMd('Tom &amp; Jerry &quot;x&quot;', { paragraph: (value) => value }), 'Tom & Jerry "x"');
  assert.equal(termMd('&#x26; &#38; &nbsp;', { paragraph: (value) => value }), '& & \u00A0');
  assert.equal(termMd('&eacute; &Eacute; &rsquo; &trade;', { paragraph: (value) => value }), 'é É ’ ™');
  assert.equal(
    termMd('Tom &amp; Jerry', { paragraph: (value) => value, unescape: false }),
    'Tom &amp; Jerry',
  );
  assert.equal(termMd('Hi 😀 👨‍👩‍👧‍👦 ❤️ 🇺🇸 1️⃣', { paragraph: (value) => value, emoji: false }), 'Hi     ');
  assert.equal(termMd('Hi\tthere', { paragraph: (value) => value, tab: 2 }), 'Hi  there');
});

test('uses reference definitions without rendering them as content', () => {
  assert.equal(
    termMd('[site]: https://example.com\n\n[site]', {
      paragraph: (value) => value,
      link: (value) => value,
      href: (value) => `<${value}>`,
    }),
    'site <https://example.com>',
  );
});
