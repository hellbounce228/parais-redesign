function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function decode(value) {
  const named = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»',
    ndash: '-', mdash: '-', hellip: '…', copy: '©', reg: '®', bull: '•', trade: '™',
    bdquo: '„', rdquo: '”', ldquo: '“', rsquo: '’', lsquo: '‘', middot: '·',
    euro: '€', pound: '£', deg: '°', sup2: '²', shy: '', times: '×', thorn: 'þ', THORN: 'Þ',
    eth: 'ð', ETH: 'Ð', aelig: 'æ', AElig: 'Æ', ouml: 'ö', Ouml: 'Ö',
    aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', yacute: 'ý'
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z0-9]+);/gi, (entity, name) => {
    if (name[0] !== '#') return Object.hasOwn(named, name) ? named[name] : entity;
    const n = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2),16) : Number(name.slice(1));
    return Number.isInteger(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
  });
}

function cleanText(html) {
  return decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').replace(/\s+([.,?!])/g, '$1').trim();
}

module.exports = { esc, decode, cleanText };
