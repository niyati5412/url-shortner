const urlInput = document.getElementById('urlInput');
const aliasInput = document.getElementById('aliasInput');
const shortenBtn = document.getElementById('shortenBtn');
const errorMsg = document.getElementById('errorMsg');
const resultCard = document.getElementById('resultCard');
const shortUrlLink = document.getElementById('shortUrlLink');
const copyBtn = document.getElementById('copyBtn');
const historyList = document.getElementById('historyList');

// Keeps track of links created in this session
let linkHistory = [];

shortenBtn.addEventListener('click', async () => {
  const originalUrl = urlInput.value.trim();
  const customAlias = aliasInput.value.trim();

  // Reset previous messages
  errorMsg.textContent = '';
  resultCard.classList.add('hidden');

  if (!originalUrl) {
    errorMsg.textContent = 'Please enter a URL';
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/shorten', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        originalUrl,
        customAlias: customAlias || undefined
      })
    });

    const data = await response.json();

    if (!response.ok) {
      errorMsg.textContent = data.error;
      return;
    }

    // Show the result card
    shortUrlLink.href = data.shortUrl;
    shortUrlLink.textContent = data.shortUrl;
    resultCard.classList.remove('hidden');

    // Add to history
    linkHistory.unshift({ shortUrl: data.shortUrl, originalUrl });
    renderHistory();

    // Clear inputs for next use
    urlInput.value = '';
    aliasInput.value = '';

  } catch (error) {
    errorMsg.textContent = 'Something went wrong. Is the server running?';
  }
});

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(shortUrlLink.textContent);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyBtn.textContent = 'Copy';
  }, 1500);
});

function renderHistory() {
  historyList.innerHTML = '';

  linkHistory.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="${item.shortUrl}" target="_blank">${item.shortUrl}</a>
      <span>${item.originalUrl.substring(0, 25)}...</span>
    `;
    historyList.appendChild(li);
  });
}