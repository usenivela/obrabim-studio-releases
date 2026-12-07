const FALLBACK_RELEASE = {
  tag_name: 'v2.6.1',
  published_at: '2026-12-07T17:35:15Z',
  html_url: 'https://github.com/usenivela/obrabim-studio-releases/releases/tag/v2.6.1',
  assets: [
    {
      name: 'Nivela.Setup.2.6.1.exe',
      size: 116952533,
      browser_download_url:
        'https://github.com/usenivela/obrabim-studio-releases/releases/download/v2.6.1/Nivela.Setup.2.6.1.exe'
    },
    {
      name: 'Nivela.2.6.1.exe',
      size: 101511008,
      browser_download_url:
        'https://github.com/usenivela/obrabim-studio-releases/releases/download/v2.6.1/Nivela.2.6.1.exe'
    }
  ]
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Nivela-Landing/1.0'
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(
      'https://api.github.com/repos/usenivela/obrabim-studio-releases/releases/latest',
      { headers }
    );

    if (!response.ok) {
      return res.status(200).json(FALLBACK_RELEASE);
    }

    const data = await response.json();
    if (!data || !data.tag_name) {
      return res.status(200).json(FALLBACK_RELEASE);
    }

    const normalized = {
      tag_name: data.tag_name,
      published_at: data.published_at || data.created_at || FALLBACK_RELEASE.published_at,
      html_url: data.html_url || FALLBACK_RELEASE.html_url,
      assets: Array.isArray(data.assets)
        ? data.assets.map((asset) => ({
            name: asset.name,
            size: asset.size,
            browser_download_url: asset.browser_download_url
          }))
        : FALLBACK_RELEASE.assets
    };

    return res.status(200).json(normalized);
  } catch (_err) {
    return res.status(200).json(FALLBACK_RELEASE);
  }
};
