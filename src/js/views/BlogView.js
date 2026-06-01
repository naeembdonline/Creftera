/* ==========================================================================
   Craftera Journal/Blog View
   ========================================================================== */

export class BlogView {
  // Automatic environment detection helper
  static getApiHost() {
    // Priority 1: Automatic localhost detection
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
      return 'http://localhost:1337';
    }

    // Priority 2: Manual environment overrides
    if (window.CRAFTERA_API_URL) return window.CRAFTERA_API_URL;
    if (window.ENV?.STRAPI_URL) return window.ENV.STRAPI_URL;
    const localStorageHost = localStorage.getItem('craftera_api_host');
    if (localStorageHost) return localStorageHost;

    // Priority 3: Production fallback
    return 'https://api.craftera.bd';
  }

  static render(container, articleId = null) {
    this.container = container;

    if (articleId) {
      this.renderSingleArticle(articleId);
    } else {
      // Set SEO
      document.title = "Journal - Craftera";
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.content = "Read the latest thoughts on sustainable design, eco-friendly materials, and wabi-sabi interiors by Craftera.";

      this.currentPage = 1;
      this.articlesPerPage = 8;
      this.articlesData = [];
      this.drawMarkup();
    }
  }

  static drawMarkup() {
    this.container.innerHTML = `
      <section class="journal-header" style="padding: 6rem 2rem 4rem; text-align: center; background: var(--color-bg-alt);">
        <h1 style="font-family: 'Cinzel', serif; font-size: 2.5rem; margin-bottom: 1rem;">The Craftera Journal</h1>
        <p style="color: var(--color-text); opacity: 0.8; max-width: 600px; margin: 0 auto;">Thoughts on sustainable living, the beauty of imperfection, and the artisans behind our crafts.</p>
      </section>
      
      <section class="journal-feed" style="padding: 4rem 2rem;">
        <div class="container" style="max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 3rem;" id="articleList">
          <div style="grid-column: 1 / -1; text-align: center; padding: 4rem;">
            <i class="fa-solid fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--color-accent); margin-bottom: 1rem;"></i>
            <p>Loading Journal...</p>
          </div>
        </div>
      </section>
    `;

    this.loadArticles();
  }

  static async loadArticles() {
    const listContainer = this.container.querySelector('#articleList');
    if (!listContainer) return;

    try {
      const apiHost = this.getApiHost();
      const res = await fetch(`${apiHost}/api/articles?populate=*`);
      if (!res.ok) throw new Error('Failed to fetch articles');
      
      const data = await res.json();
      this.articlesData = data.data || [];
      this.renderArticleGrid();
    } catch (err) {
      console.error(err);
      if (listContainer) {
        listContainer.style.display = 'block';
        listContainer.innerHTML = `
          <div style="text-align: center; padding: 4rem;">
            <p style="color: #e63946;">Could not connect to the journal server.</p>
          </div>
        `;
      }
    }
  }

  static renderArticleGrid() {
    const listContainer = this.container.querySelector('#articleList');
    if (!listContainer) return;

    if (this.articlesData.length === 0) {
      listContainer.style.display = 'block';
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 4rem; border: 1px dashed var(--color-border-dark);">
          <i class="fa-solid fa-pen-nib" style="font-size: 2.5rem; color: var(--color-accent); margin-bottom: 1rem;"></i>
          <h3>No Articles Yet</h3>
          <p style="color: var(--color-text); opacity: 0.8;">We are penning our first piece. Check back soon.</p>
        </div>
      `;
      return;
    }

    const paginated = this.articlesData.slice(0, this.currentPage * this.articlesPerPage);

    const html = paginated.map(item => {
      const article = item.attributes;
      const apiHost = this.getApiHost();
      const imgHtml = article.coverImage && article.coverImage.data
        ? `<img src="${apiHost}${article.coverImage.data.attributes.url}" alt="${article.title}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;" onmouseover="this.parentElement.style.transform='scale(1.05)'" onmouseout="this.parentElement.style.transform='scale(1)'">`
        : `<i class="fa-solid fa-image" style="font-size: 3rem; color: var(--color-border-dark);"></i>`;
        
      let rawText = typeof article.content === 'string' ? article.content.replace(/<[^>]*>?/gm, '') : '';
      let snippet = article.metaDescription || (rawText.length > 150 ? rawText.substring(0, 150) + '...' : rawText) || 'Explore this piece to learn more about our ongoing journey.';

      return `
        <article class="journal-card" onclick="window.location.hash='#/journal/${item.id}'" style="display: flex; flex-direction: column; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--border-radius-sm); overflow: hidden; transition: transform 0.3s ease, box-shadow 0.3s ease; box-shadow: 0 4px 15px rgba(0,0,0,0.02); cursor: pointer;" onmouseover="this.style.transform='translateY(-5px)'; this.style.boxShadow='0 12px 30px rgba(0,0,0,0.08)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(0,0,0,0.02)'">
          <div style="height: 240px; overflow: hidden; position: relative; background: var(--color-bg-alt); display: flex; align-items: center; justify-content: center;">
            <div style="width: 100%; height: 100%; transition: transform 0.5s ease;" class="img-wrapper">
              ${imgHtml}
            </div>
          </div>
          <div style="padding: 2rem; flex-grow: 1; display: flex; flex-direction: column;">
            <span style="font-size: 0.8rem; color: var(--color-sage); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; margin-bottom: 0.8rem; display: block;">${new Date(article.updatedAt).toLocaleDateString()}</span>
            <h2 style="font-family: 'Cinzel', serif; font-size: 1.4rem; margin-bottom: 1rem; color: var(--color-text); line-height: 1.4;">${article.title}</h2>
            <div style="line-height: 1.6; color: var(--color-text); opacity: 0.8; font-size: 0.95rem; margin-bottom: 1.5rem; flex-grow: 1;">
              ${snippet}
            </div>
            <div style="margin-top: auto; border-top: 1px solid var(--color-border-dark); padding-top: 1rem;">
              <span style="color: var(--color-accent); font-weight: 500; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;">Read Article &rarr;</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    let loadMoreHtml = '';
    if (this.articlesData.length > this.currentPage * this.articlesPerPage) {
      loadMoreHtml = `
        <div style="grid-column: 1 / -1; text-align: center; margin-top: 3rem;">
          <button class="btn btn-secondary" id="btnLoadMoreArticles" style="min-width: 200px;">Load More Stories</button>
        </div>
      `;
    }

    listContainer.innerHTML = html + loadMoreHtml;

    const btnLoadMore = listContainer.querySelector('#btnLoadMoreArticles');
    if (btnLoadMore) {
      btnLoadMore.addEventListener('click', (e) => {
        e.stopPropagation();
        this.currentPage++;
        this.renderArticleGrid();
      });
    }
  }

  static async renderSingleArticle(id) {
    this.container.innerHTML = `
      <section style="padding: 6rem 2rem; text-align: center;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--color-accent);"></i>
      </section>
    `;

    try {
      const apiHost = this.getApiHost();
      const res = await fetch(`${apiHost}/api/articles/${id}?populate=*`);
      if (!res.ok) throw new Error('Article not found');
      const data = await res.json();
      const article = data.data.attributes;

      document.title = `${article.title} - Craftera Journal`;

      const imgHtml = article.coverImage && article.coverImage.data
        ? `<img src="${apiHost}${article.coverImage.data.attributes.url}" alt="${article.title}" style="width: 100%; max-height: 600px; object-fit: cover; border-radius: var(--border-radius-sm); margin-bottom: 3rem;">`
        : '';

      this.container.innerHTML = `
        <article style="max-width: 800px; margin: 0 auto; padding: 4rem 2rem 8rem;">
          <a href="#/journal" style="color: var(--color-sage); text-decoration: none; display: inline-block; margin-bottom: 2rem; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.1em;">
            <i class="fa-solid fa-arrow-left" style="margin-right: 0.5rem;"></i> Back to Journal
          </a>
          <span style="font-size: 0.9rem; color: var(--color-sage); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; display: block; margin-bottom: 1rem;">${new Date(article.updatedAt).toLocaleDateString()}</span>
          <h1 style="font-family: 'Cinzel', serif; font-size: 3rem; margin-bottom: 2rem; line-height: 1.2;">${article.title}</h1>
          ${imgHtml}
          <div style="font-size: 1.1rem; line-height: 1.9; color: var(--color-text); text-align: justify; overflow-wrap: break-word;">
            ${typeof article.content === 'string' ? article.content.replace(/\n/g, '<br>') : 'No content available.'}
          </div>
        </article>
      `;
      window.scrollTo(0, 0);
    } catch (err) {
      console.error(err);
      this.container.innerHTML = `
        <div style="text-align: center; padding: 6rem 2rem;">
          <h2 style="font-family: 'Cinzel', serif; margin-bottom: 1rem;">Article Not Found</h2>
          <p style="margin-bottom: 2rem;">This story may have been removed or archived.</p>
          <a href="#/journal" class="btn btn-primary">Return to Journal</a>
        </div>
      `;
    }
  }
}
