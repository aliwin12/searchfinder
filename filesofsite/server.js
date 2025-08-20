const express = require('express');
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.render('index'));

app.get('/search', async (req, res) =&gt; {
  const q = req.query.q;
  if (!q) return res.redirect('/');
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);
    const results = [];
    $('.result').each((i, el) =&gt; {
      const a = $(el).find('a').first();
      const title = a.text().trim();
      const href = a.attr('href');
      const snippet = $(el).find('.result__snippet').text().trim();
      if (title &amp;&amp; href) results.push({ title, href, snippet });
    });
    res.render('results', { q, results });
  } catch (err) {
    res.render('results', { q, results: [], error: 'Ошибка загрузки результатов.' });
  }
});
app.listen(3000, () =&gt; console.log('Search app running on http://localhost:3000'));