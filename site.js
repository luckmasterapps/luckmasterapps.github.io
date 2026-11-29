// Add the Play URL here when WinCheck CA becomes available.
const caPlayUrl = document.querySelector('[data-play-url]');
if (caPlayUrl && caPlayUrl.dataset.playUrl) {
  const link = document.createElement('a');
  link.className = 'button button-dark';
  link.href = caPlayUrl.dataset.playUrl;
  link.textContent = 'Get it on Google Play';
  caPlayUrl.replaceWith(link);
}
const copyButton = document.querySelector('#copy-email');
if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText('luckmasterapps@gmail.com');
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Please select and copy luckmasterapps@gmail.com.';
    }
  });
}
