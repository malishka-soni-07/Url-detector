const input = document.getElementById('urlInput');
const button = document.getElementById('checkBtn');
const result = document.getElementById('result');

function showResult(type, title, message) {
  result.className = `result ${type}`;
  const icons = { good: '✓', warn: '⚑', bad: '×', neutral: '⌁' };
  result.innerHTML = `<span class="result-icon">${icons[type]}</span><div><strong>${title}</strong><p>${message}</p></div>`;
}

function inspectURL() {
  const raw = input.value.trim();
  if (!raw) {
    showResult('neutral', 'Please enter a URL', 'Type a web address first, for example https://www.example.com.');
    input.focus();
    return;
  }

  // Check the required prefix exactly. Do not silently repair the user's input.
  if (!raw.startsWith('https://')) {
    if (raw.startsWith('http://')) {
      showResult('warn', 'Yellow flag: HTTP detected', 'This link starts with http://, not https://. HTTPS is preferred because it encrypts the connection. This does not by itself prove that a site is unsafe.');
    } else {
      showResult('warn', 'Yellow flag: protocol format is not correct', 'The address must begin exactly with https://. Check the spelling of https and make sure the two slashes are in the correct place.');
    }
    return;
  }

  const afterProtocol = raw.slice(8);
  if (!afterProtocol.startsWith('www.')) {
    showResult('warn', 'Yellow flag: check the www part', 'This project expects www. immediately after https://. Real websites can also work without www, so this is a project rule rather than a universal internet rule.');
    return;
  }

  const host = afterProtocol.split(/[/?#]/)[0];
  const labels = host.split('.');
  if (labels.length < 3 || labels[0] !== 'www' || labels.some(part => !part)) {
    showResult('bad', 'URL structure needs attention', 'Expected format: https://www.domainname.com — with www, a domain name and an ending separated by dots.');
    return;
  }

  const domain = labels[1];
  const ending = labels.slice(2).join('.');
  if (!/^[a-zA-Z0-9-]{1,63}$/.test(domain) || domain.startsWith('-') || domain.endsWith('-')) {
    showResult('bad', 'Domain name format looks incorrect', 'The domain part should use letters, numbers or hyphens, and should not begin or end with a hyphen.');
    return;
  }
  if (!/^[a-zA-Z]{2,}$/.test(ending)) {
    showResult('bad', 'Domain ending looks unusual', 'For this simple checker, the ending should contain at least two letters, such as com, org, in or gov.');
    return;
  }

  const descriptions = {
    com: 'Commercial — commonly used by businesses, but also widely used by other websites.',
    org: 'Organization — often used by organizations and non-profits; the ending alone does not verify the organization.',
    in: 'India — India’s country-code domain ending; it does not automatically mean a government website.',
    gov: 'Government — a government-related ending. In India, official government websites commonly use .gov.in.',
    'gov.in': 'Government in India — commonly used for official Indian government websites.'
  };
  const meaning = descriptions[ending.toLowerCase()] || `The domain ending is .${ending}. It is a top-level domain (TLD); its meaning depends on the registry and domain rules.`;
  showResult('good', 'Format check passed ✓', `The URL follows this project's expected format. Domain: ${domain}. Ending: .${ending}. ${meaning} Remember: correct format does not guarantee that the website is safe or genuine.`);
}

button.addEventListener('click', inspectURL);
input.addEventListener('keydown', event => { if (event.key === 'Enter') inspectURL(); });
